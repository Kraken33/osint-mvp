import { NextResponse } from "next/server";
import { sendFreeReportEmail } from "@/lib/email/resendClient";
import { COUNTRY_META } from "@/lib/i18n/translations";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import { readJsonBodyWithLimit } from "@/lib/security/requestValidation";
import { isValidUuid } from "@/lib/security/urlSafety";
import { getTreeScan, saveTreeScanEmail } from "@/lib/store/treeScanStore";
import type { Locale } from "@/lib/types";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };

function parseLocale(raw: unknown): Locale {
  if (raw === "ru" || raw === "uk" || raw === "en") return raw;
  return "ru";
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit("report-email", ip, 5, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please try again in a few minutes." },
        {
          status: 429,
          headers: {
            ...NO_STORE_HEADERS,
            "Retry-After": String(rl.retryAfterSec),
          },
        }
      );
    }

    const parsedBody = await readJsonBodyWithLimit<{
      scanId?: unknown;
      email?: unknown;
      locale?: unknown;
    }>(req, 4096);

    if (!parsedBody.ok) {
      return NextResponse.json(
        { error: parsedBody.error },
        { status: parsedBody.status, headers: NO_STORE_HEADERS }
      );
    }

    const scanId =
      typeof parsedBody.data.scanId === "string"
        ? parsedBody.data.scanId.trim()
        : "";
    const email =
      typeof parsedBody.data.email === "string"
        ? parsedBody.data.email.trim()
        : "";
    const locale = parseLocale(parsedBody.data.locale);

    if (!isValidUuid(scanId)) {
      return NextResponse.json(
        { error: "A valid report ID is required." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const scan = await getTreeScan(scanId);
    if (!scan) {
      return NextResponse.json(
        { error: "Report not found." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    // Persist lead email on tree_scans so saved-report leads are retained
    await saveTreeScanEmail(scanId, email);

    const countries = (scan.teaser.matchedCountries ?? []).map(
      (code) => COUNTRY_META[code]?.names[locale] ?? code
    );

    const result = await sendFreeReportEmail({
      to: email,
      scanId,
      locale,
      surnames: scan.teaser.surnamesAnalyzed ?? [],
      countries,
      leadsCount: scan.teaser.totalLeads ?? 0,
    });

    if (!result.sent && result.skippedReason !== "resend_not_configured") {
      return NextResponse.json(
        { error: "Failed to deliver email. Please try copying the link instead." },
        { status: 502, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      { ok: true, sent: result.sent },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    console.error("POST /api/report-email error:", err);
    return NextResponse.json(
      { error: "Unexpected error sending report email." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
