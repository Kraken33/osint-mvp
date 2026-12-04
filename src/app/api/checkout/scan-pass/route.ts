import { NextResponse } from "next/server";
import {
  reportApiFailure,
  reportServerException,
} from "@/lib/monitoring/errorTracker";
import {
  createLavaInvoice,
  isLavaScanPassConfigured,
  resolveLavaPaymentMethod,
  resolveScanPassLavaOfferId,
  type LavaCurrency,
} from "@/lib/payments/lavaClient";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import { readJsonBodyWithLimit } from "@/lib/security/requestValidation";
import {
  buildDeviceCookieHeader,
  getScanPassStatus,
  PAID_DAILY_SCAN_LIMIT,
  resolveDeviceCookie,
  savePendingScanPassOrder,
  SCAN_PASS_DURATION_DAYS,
  SCAN_PASS_PRICE_EUR,
} from "@/lib/security/scanQuota";
import type { Locale } from "@/lib/types";

export const maxDuration = 30;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };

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

export async function GET(req: Request) {
  const device = resolveDeviceCookie(req);
  const status = getScanPassStatus({ req, deviceId: device.deviceId });
  const res = NextResponse.json(status, { headers: NO_STORE_HEADERS });
  if (device.shouldSetCookie) {
    res.headers.append("Set-Cookie", buildDeviceCookieHeader(device.signedValue));
  }
  return res;
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const device = resolveDeviceCookie(req);

    const attachCookies = (res: NextResponse) => {
      if (device.shouldSetCookie) {
        res.headers.append(
          "Set-Cookie",
          buildDeviceCookieHeader(device.signedValue)
        );
      }
      return res;
    };

    const rl = checkRateLimit("checkout_scan_pass", ip, 10, 10 * 60 * 1000);
    if (!rl.allowed) {
      return attachCookies(
        NextResponse.json(
          {
            error:
              "Too many checkout attempts. Please try again in a few minutes.",
          },
          {
            status: 429,
            headers: {
              ...NO_STORE_HEADERS,
              "Retry-After": String(rl.retryAfterSec),
            },
          }
        )
      );
    }

    if (!isLavaScanPassConfigured()) {
      reportApiFailure({
        provider: "lava",
        operation: "scan_pass_checkout_not_configured",
        statusCode: 503,
        detail: "Lava.top env vars are missing on server for Scan Pass",
        severity: "error",
        throttleMs: 300_000,
      });
      return attachCookies(
        NextResponse.json(
          { error: "Payment gateway is temporarily unavailable." },
          { status: 503, headers: NO_STORE_HEADERS }
        )
      );
    }

    const parsedBody = await readJsonBodyWithLimit<{
      email?: unknown;
      currency?: unknown;
      paymentMethod?: unknown;
      locale?: unknown;
    }>(req, 4096);

    if (!parsedBody.ok) {
      return attachCookies(
        NextResponse.json(
          { error: parsedBody.error },
          { status: parsedBody.status, headers: NO_STORE_HEADERS }
        )
      );
    }

    const body = parsedBody.data;
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const currency = parseCurrency(body.currency);
    const paymentMethod = resolveLavaPaymentMethod(
      currency,
      body.paymentMethod
    );
    const locale = parseLocale(body.locale);

    if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
      return attachCookies(
        NextResponse.json(
          { error: "A valid email address is required for checkout." },
          { status: 400, headers: NO_STORE_HEADERS }
        )
      );
    }

    const offerId = resolveScanPassLavaOfferId();
    if (!offerId) {
      return attachCookies(
        NextResponse.json(
          { error: "Scan Pass package is temporarily unavailable." },
          { status: 503, headers: NO_STORE_HEADERS }
        )
      );
    }

    const origin = resolvePublicOrigin();
    const treePath = `${origin}/tree`;

    const invoice = await createLavaInvoice({
      email,
      offerId,
      currency,
      paymentMethod,
      locale,
      successUrl: `${treePath}?pass_paid=1`,
      failUrl: `${treePath}?pass_error=1`,
      cancelUrl: `${treePath}?pass_cancelled=1`,
    });

    savePendingScanPassOrder({
      contractId: invoice.contractId,
      deviceId: device.deviceId,
      ip,
      email,
      currency,
      locale,
      amountEur: SCAN_PASS_PRICE_EUR,
    });

    return attachCookies(
      NextResponse.json(
        {
          paymentUrl: invoice.paymentUrl,
          contractId: invoice.contractId,
          amountEur: SCAN_PASS_PRICE_EUR,
          currency,
          dailyLimit: PAID_DAILY_SCAN_LIMIT,
          durationDays: SCAN_PASS_DURATION_DAYS,
        },
        { headers: NO_STORE_HEADERS }
      )
    );
  } catch (err) {
    await reportServerException(err, {
      source: "api_checkout_scan_pass",
      pathname: "/api/checkout/scan-pass",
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
