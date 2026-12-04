import crypto from "crypto";
import { reportApiFailure } from "@/lib/monitoring/errorTracker";
import {
  isValidContractId,
  sanitizeExternalUrl,
} from "@/lib/security/urlSafety";
import type { Locale } from "@/lib/types";
import type { PaidReportTier, ReportTier } from "@/lib/tree/treeTypes";

export type LavaCurrency = "EUR" | "RUB" | "USD";

export type LavaPaymentMethod = "CARD" | "APPLE_PAY" | "PAYPAL" | "SBP";

export function resolveLavaPaymentMethod(
  currency: LavaCurrency,
  raw?: unknown
): LavaPaymentMethod | undefined {
  if (currency === "EUR") {
    if (raw === "APPLE_PAY" || raw === "PAYPAL" || raw === "CARD") return raw;
    return "CARD";
  }
  if (currency === "RUB") {
    if (raw === "SBP") return "SBP";
    // Lava.top API v3 returns 500 when explicit paymentMethod="CARD" is sent with RUB;
    // omitting paymentMethod routes cleanly to default Russian cards.
    return undefined;
  }
  // USD supports CARD only (APPLE_PAY/PAYPAL return 500 in USD on Lava.top v3)
  return "CARD";
}

export interface LavaCreateInvoiceInput {
  email: string;
  offerId: string;
  currency: LavaCurrency;
  paymentMethod?: LavaPaymentMethod;
  locale: Locale;
  successUrl: string;
  failUrl: string;
  cancelUrl: string;
}

export interface LavaCreateInvoiceResult {
  contractId: string;
  paymentUrl: string;
  rawStatus?: string;
}

export interface LavaInvoiceStatusResult {
  contractId: string;
  status: string;
  isPaid: boolean;
  email?: string;
}

const LAVA_GATE_BASE = "https://gate.lava.top";

export function isLavaConfigured(): boolean {
  return Boolean(
    process.env.LAVA_API_KEY?.trim() &&
      process.env.LAVA_OFFER_DEEP_ARCHIVE?.trim() &&
      process.env.LAVA_OFFER_FULL_DOSSIER?.trim()
  );
}

export function resolveScanPassLavaOfferId(): string | null {
  return (
    process.env.LAVA_OFFER_SCAN_PASS?.trim() ||
    process.env.LAVA_OFFER_DEEP_ARCHIVE?.trim() ||
    null
  );
}

export function isLavaScanPassConfigured(): boolean {
  return Boolean(
    process.env.LAVA_API_KEY?.trim() && resolveScanPassLavaOfferId()
  );
}

export function resolveLavaOfferId(
  currentTier: ReportTier,
  targetTier: PaidReportTier
): string | null {
  if (currentTier === "deep_archive" && targetTier === "full_dossier") {
    return (
      process.env.LAVA_OFFER_UPGRADE?.trim() ||
      process.env.LAVA_OFFER_FULL_DOSSIER?.trim() ||
      null
    );
  }
  if (targetTier === "deep_archive") {
    return process.env.LAVA_OFFER_DEEP_ARCHIVE?.trim() || null;
  }
  if (targetTier === "full_dossier") {
    return process.env.LAVA_OFFER_FULL_DOSSIER?.trim() || null;
  }
  return null;
}

function mapBuyerLanguage(locale: Locale): "RU" | "EN" {
  return locale === "en" ? "EN" : "RU";
}

export async function createLavaInvoice(
  input: LavaCreateInvoiceInput
): Promise<LavaCreateInvoiceResult> {
  const apiKey = process.env.LAVA_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("Payment provider credentials are not configured.");
  }

  const resolvedMethod = resolveLavaPaymentMethod(
    input.currency,
    input.paymentMethod
  );

  const payload: Record<string, unknown> = {
    email: input.email.trim(),
    offerId: input.offerId,
    currency: input.currency,
    buyerLanguage: mapBuyerLanguage(input.locale),
    successful_return_url: input.successUrl,
    failure_return_url: input.failUrl,
    cancel_return_url: input.cancelUrl,
    ...(resolvedMethod ? { paymentMethod: resolvedMethod } : {}),
  };

  let res: Response;
  try {
    res = await fetch(`${LAVA_GATE_BASE}/api/v3/invoice`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "X-Api-Key": apiKey,
      },
      body: JSON.stringify(payload),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch (err) {
    reportApiFailure({
      provider: "lava",
      operation: "create_invoice",
      error: err,
      severity: "error",
      extra: {
        currency: input.currency,
        payment_method: resolvedMethod ?? "default",
      },
    });
    throw err;
  }

  const text = await res.text();
  let data: Record<string, unknown> = {};
  try {
    data = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  } catch {
    data = { raw: text };
  }

  if (!res.ok) {
    const errMsg =
      (typeof data.error === "string" && data.error) ||
      (typeof data.message === "string" && data.message) ||
      `Lava.top API HTTP ${res.status}`;
    reportApiFailure({
      provider: "lava",
      operation: "create_invoice",
      statusCode: res.status,
      detail: errMsg,
      severity: "error",
      extra: {
        currency: input.currency,
        payment_method: resolvedMethod ?? "default",
      },
    });
    throw new Error(errMsg);
  }

  const contractId =
    (typeof data.id === "string" && data.id.trim()) ||
    (typeof data.contractId === "string" && data.contractId.trim()) ||
    "";
  const rawPaymentUrl =
    (typeof data.paymentUrl === "string" && data.paymentUrl) ||
    (typeof data.url === "string" && data.url) ||
    "";
  const paymentUrl = sanitizeExternalUrl(rawPaymentUrl, { requireHttps: true });

  if (!isValidContractId(contractId) || !paymentUrl) {
    reportApiFailure({
      provider: "lava",
      operation: "create_invoice_invalid_payload",
      detail: "Missing valid contractId or paymentUrl in Lava.top response",
      severity: "error",
      extra: {
        currency: input.currency,
        payment_method: resolvedMethod ?? "default",
      },
    });
    throw new Error("Payment provider returned an invalid checkout session.");
  }

  return {
    contractId,
    paymentUrl,
    rawStatus: typeof data.status === "string" ? data.status : undefined,
  };
}

export function isLavaStatusPaid(status: unknown): boolean {
  if (typeof status !== "string") return false;
  const normalized = status.trim().toLowerCase();
  return (
    normalized === "completed" ||
    normalized === "paid" ||
    normalized === "success" ||
    normalized === "succeeded" ||
    normalized === "payment.success"
  );
}

export async function getLavaInvoiceStatus(
  contractId: string
): Promise<LavaInvoiceStatusResult | null> {
  const apiKey = process.env.LAVA_API_KEY?.trim();
  if (!apiKey || !isValidContractId(contractId)) return null;

  const endpoints = [
    `${LAVA_GATE_BASE}/api/v2/invoices/${encodeURIComponent(contractId)}`,
    `${LAVA_GATE_BASE}/api/v1/invoices/${encodeURIComponent(contractId)}`,
  ];

  let lastStatus: number | undefined;
  let lastError: unknown;

  for (const url of endpoints) {
    try {
      const res = await fetch(url, {
        method: "GET",
        headers: {
          Accept: "application/json",
          "X-Api-Key": apiKey,
        },
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      });
      if (!res.ok) {
        lastStatus = res.status;
        continue;
      }
      const data = (await res.json()) as Record<string, unknown>;
      const status = typeof data.status === "string" ? data.status : "";
      const buyer =
        data.buyer && typeof data.buyer === "object"
          ? (data.buyer as Record<string, unknown>)
          : undefined;
      const email =
        (typeof buyer?.email === "string" && buyer.email) ||
        (typeof data.email === "string" && data.email) ||
        undefined;

      return {
        contractId,
        status,
        isPaid: isLavaStatusPaid(status),
        email,
      };
    } catch (err) {
      lastError = err;
      continue;
    }
  }

  reportApiFailure({
    provider: "lava",
    operation: "get_invoice_status",
    statusCode: lastStatus,
    error: lastError,
    detail: "Failed to verify invoice status across Lava.top endpoints",
    severity: "warning",
    throttleMs: 30_000,
  });

  return null;
}

export function verifyLavaWebhookApiKey(receivedKey: string | null): boolean {
  const expected = process.env.LAVA_WEBHOOK_SECRET?.trim();
  if (!expected || !receivedKey) return false;

  const a = Buffer.from(receivedKey.trim(), "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
