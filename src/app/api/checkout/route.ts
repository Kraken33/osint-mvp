import { NextResponse } from "next/server";
import {
  reportApiFailure,
  reportServerException,
} from "@/lib/monitoring/errorTracker";
import {
  createLavaInvoice,
  isLavaConfigured,
  resolveLavaOfferId,
  resolveLavaPaymentMethod,
  type LavaCurrency,
} from "@/lib/payments/lavaClient";
import { savePaymentSession } from "@/lib/payments/lavaOrders";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import {
  readJsonBodyWithLimit,
  sanitizeAttachmentsStrict,
  sanitizePromptText,
} from "@/lib/security/requestValidation";
import { isValidUuid } from "@/lib/security/urlSafety";
import { getTreeScan } from "@/lib/store/treeScanStore";
import {
  getUpgradeDeltaEur,
  TIER_MAX_FILES,
  type PaidReportTier,
  type UserResearchContextInput,
} from "@/lib/tree/treeTypes";
import type { Locale } from "@/lib/types";

export const maxDuration = 30;

const MAX_CHECKOUT_BODY_BYTES = 18 * 1024 * 1024; // ~12 MB binary files in base64 + JSON overhead
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };

function parsePaidDeepTier(
  raw: unknown
): Exclude<PaidReportTier, "basic"> | null {
  if (raw === "deep_archive" || raw === "full_dossier") return raw;
  return null;
}

function parseCurrency(raw: unknown): LavaCurrency {
  if (raw === "RUB" || raw === "USD" || raw === "EUR") return raw;
  return "EUR";
}

function parseLocale(raw: unknown): Locale {
  if (raw === "ru" || raw === "uk" || raw === "en") return raw;
  return "en";
}

function resolvePublicOrigin(): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (envUrl) {
    try {
      const parsed = new URL(envUrl);
      if (parsed.protocol === "https:") {
        return parsed.origin;
      }
    } catch {
      // Fall back to canonical production origin
    }
  }
  return "https://rootsradar.cc";
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit("checkout", ip, 10, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many checkout attempts. Please try again in a few minutes." },
        {
          status: 429,
          headers: {
            ...NO_STORE_HEADERS,
            "Retry-After": String(rl.retryAfterSec),
          },
        }
      );
    }

    if (!isLavaConfigured()) {
      reportApiFailure({
        provider: "lava",
        operation: "checkout_not_configured",
        statusCode: 503,
        detail: "Lava.top env vars are missing on server",
        severity: "error",
        throttleMs: 300_000,
      });
      return NextResponse.json(
        { error: "Payment gateway is temporarily unavailable." },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }

    const parsedBody = await readJsonBodyWithLimit<{
      scanId?: unknown;
      targetTier?: unknown;
      email?: unknown;
      currency?: unknown;
      paymentMethod?: unknown;
      locale?: unknown;
      userNotes?: unknown;
      attachments?: unknown;
    }>(req, MAX_CHECKOUT_BODY_BYTES);

    if (!parsedBody.ok) {
      return NextResponse.json(
        { error: parsedBody.error },
        { status: parsedBody.status, headers: NO_STORE_HEADERS }
      );
    }

    const body = parsedBody.data;
    const scanId = typeof body.scanId === "string" ? body.scanId.trim() : "";
    const targetTier = parsePaidDeepTier(body.targetTier);
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const currency = parseCurrency(body.currency);
    const paymentMethod = resolveLavaPaymentMethod(currency, body.paymentMethod);
    const locale = parseLocale(body.locale);
    const notes = sanitizePromptText(body.userNotes, 2500, { multiline: true });

    if (!isValidUuid(scanId)) {
      return NextResponse.json(
        { error: "A valid scanId is required." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    if (!targetTier) {
      return NextResponse.json(
        { error: "targetTier must be deep_archive or full_dossier." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: "A valid email address is required for checkout." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const scan = await getTreeScan(scanId, { fresh: true });
    if (!scan) {
      return NextResponse.json(
        { error: "Research scan not found. Please run a new scan." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    const deltaEur = getUpgradeDeltaEur(scan.tier, targetTier);
    if (deltaEur <= 0) {
      return NextResponse.json(
        {
          alreadyUnlocked: true,
          reportUrl: `/report/${encodeURIComponent(scanId)}`,
        },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    }

    const offerId = resolveLavaOfferId(scan.tier, targetTier);
    if (!offerId) {
      return NextResponse.json(
        { error: "Selected package is temporarily unavailable." },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }

    const attachments = sanitizeAttachmentsStrict(
      body.attachments,
      TIER_MAX_FILES[targetTier]
    );
    const userContext: UserResearchContextInput | undefined =
      notes || attachments.length > 0 ? { notes, attachments } : undefined;

    const origin = resolvePublicOrigin();
    const reportPath = `${origin}/report/${encodeURIComponent(scanId)}`;

    const invoice = await createLavaInvoice({
      email,
      offerId,
      currency,
      paymentMethod,
      locale,
      successUrl: `${reportPath}?paid=1&tier=${encodeURIComponent(targetTier)}`,
      failUrl: `${reportPath}?payment_error=1`,
      cancelUrl: `${reportPath}?payment_cancelled=1`,
    });

    await savePaymentSession({
      contractId: invoice.contractId,
      scanId,
      fromTier: scan.tier,
      targetTier,
      amountEur: deltaEur,
      currency,
      email,
      userContext,
    });

    return NextResponse.json(
      {
        paymentUrl: invoice.paymentUrl,
        contractId: invoice.contractId,
        amountEur: deltaEur,
        currency,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    await reportServerException(err, {
      source: "api_checkout",
      pathname: "/api/checkout",
      method: "POST",
      statusCode: 502,
      immediate: true,
    });
    return NextResponse.json(
      { error: "Failed to initialize checkout. Please try again." },
      { status: 502, headers: NO_STORE_HEADERS }
    );
  }
}
