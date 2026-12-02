import { NextResponse } from "next/server";
import {
  createLavaInvoice,
  isLavaConfigured,
  resolveLavaOfferId,
  type LavaCurrency,
} from "@/lib/payments/lavaClient";
import { savePaymentSession } from "@/lib/payments/lavaOrders";
import { getTreeScan } from "@/lib/store/treeScanStore";
import {
  getUpgradeDeltaEur,
  TIER_MAX_FILES,
  type PaidReportTier,
  type UserAttachmentPayload,
  type UserResearchContextInput,
} from "@/lib/tree/treeTypes";
import type { Locale } from "@/lib/types";

export const maxDuration = 30;

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

const MAX_BASE64_LENGTH = 5_600_000; // ~4 MB binary file
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

function sanitizeAttachments(
  raw: unknown,
  targetTier: PaidReportTier
): UserAttachmentPayload[] {
  const maxFiles = TIER_MAX_FILES[targetTier];
  if (maxFiles <= 0 || !Array.isArray(raw)) return [];

  const clean: UserAttachmentPayload[] = [];
  for (const item of raw) {
    if (clean.length >= maxFiles) break;
    if (!item || typeof item !== "object") continue;
    const obj = item as Partial<UserAttachmentPayload>;
    const mimeType =
      typeof obj.mimeType === "string"
        ? obj.mimeType.trim().toLowerCase()
        : "";
    const dataBase64 =
      typeof obj.dataBase64 === "string"
        ? obj.dataBase64.replace(/^data:[^;]+;base64,/, "").trim()
        : "";
    const name =
      typeof obj.name === "string" && obj.name.trim()
        ? obj.name.trim().slice(0, 120)
        : `document-${clean.length + 1}`;

    if (!ALLOWED_MIME_TYPES.has(mimeType)) continue;
    if (!dataBase64 || dataBase64.length > MAX_BASE64_LENGTH) continue;

    clean.push({
      name,
      mimeType,
      dataBase64,
      sizeBytes: typeof obj.sizeBytes === "number" ? obj.sizeBytes : undefined,
    });
  }
  return clean;
}

function resolvePublicOrigin(req: Request): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const reqUrl = new URL(req.url);
  // Lava.top v3 requires absolute HTTPS return URLs; use NEXT_PUBLIC_SITE_URL if local HTTP
  if (reqUrl.protocol === "https:") {
    return reqUrl.origin;
  }
  if (envUrl && envUrl.startsWith("https://")) {
    return envUrl.replace(/\/+$/, "");
  }
  return "https://rootsradar.cc";
}

export async function POST(req: Request) {
  try {
    if (!isLavaConfigured()) {
      return NextResponse.json(
        { error: "Payment gateway is not configured on the server." },
        { status: 503 }
      );
    }

    const body = (await req.json()) as {
      scanId?: string;
      targetTier?: string;
      email?: string;
      currency?: string;
      locale?: string;
      userNotes?: string;
      attachments?: unknown;
    };

    const scanId = typeof body.scanId === "string" ? body.scanId.trim() : "";
    const targetTier = parsePaidDeepTier(body.targetTier);
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const currency = parseCurrency(body.currency);
    const locale = parseLocale(body.locale);
    const notes =
      typeof body.userNotes === "string"
        ? body.userNotes.trim().slice(0, 2500)
        : "";

    if (!scanId) {
      return NextResponse.json(
        { error: "scanId is required." },
        { status: 400 }
      );
    }
    if (!targetTier) {
      return NextResponse.json(
        { error: "targetTier must be deep_archive or full_dossier." },
        { status: 400 }
      );
    }
    if (!email || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: "A valid email address is required for checkout." },
        { status: 400 }
      );
    }

    const scan = await getTreeScan(scanId, { fresh: true });
    if (!scan) {
      return NextResponse.json(
        { error: "Research scan not found. Please run a new scan." },
        { status: 404 }
      );
    }

    const deltaEur = getUpgradeDeltaEur(scan.tier, targetTier);
    if (deltaEur <= 0) {
      return NextResponse.json(
        {
          alreadyUnlocked: true,
          reportUrl: `/report/${encodeURIComponent(scanId)}`,
        },
        { status: 200 }
      );
    }

    const offerId = resolveLavaOfferId(scan.tier, targetTier);
    if (!offerId) {
      return NextResponse.json(
        { error: "Lava.top offer ID is missing for this tier." },
        { status: 503 }
      );
    }

    const attachments = sanitizeAttachments(body.attachments, targetTier);
    const userContext: UserResearchContextInput | undefined =
      notes || attachments.length > 0 ? { notes, attachments } : undefined;

    const origin = resolvePublicOrigin(req);
    const reportPath = `${origin}/report/${encodeURIComponent(scanId)}`;

    const invoice = await createLavaInvoice({
      email,
      offerId,
      currency,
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

    return NextResponse.json({
      paymentUrl: invoice.paymentUrl,
      contractId: invoice.contractId,
      amountEur: deltaEur,
      currency,
    });
  } catch (err) {
    console.error("POST /api/checkout error:", err);
    const msg =
      err instanceof Error ? err.message : "Failed to initialize checkout.";
    return NextResponse.json({ error: msg }, { status: 502 });
  }
}
