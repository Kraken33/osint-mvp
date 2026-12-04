import { after, NextResponse } from "next/server";
import { reportServerException } from "@/lib/monitoring/errorTracker";
import { fulfillScanPassOrder } from "@/lib/payments/fulfillScanPass";
import { getLavaInvoiceStatus } from "@/lib/payments/lavaClient";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import { readJsonBodyWithLimit } from "@/lib/security/requestValidation";
import {
  buildDeviceCookieHeader,
  buildScanPassCookieHeader,
  getScanPassOrder,
  getScanPassStatus,
  PAID_DAILY_SCAN_LIMIT,
  resolveActiveScanPass,
  resolveDeviceCookie,
  SCAN_PASS_DURATION_DAYS,
} from "@/lib/security/scanQuota";
import { isValidContractId } from "@/lib/security/urlSafety";

export const maxDuration = 30;

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const device = resolveDeviceCookie(req);

    const attachBaseCookies = (res: NextResponse) => {
      if (device.shouldSetCookie) {
        res.headers.append(
          "Set-Cookie",
          buildDeviceCookieHeader(device.signedValue)
        );
      }
      return res;
    };

    const rl = checkRateLimit("checkout_scan_pass_verify", ip, 40, 5 * 60 * 1000);
    if (!rl.allowed) {
      return attachBaseCookies(
        NextResponse.json(
          { error: "Too many verification requests. Please wait a moment." },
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

    const parsedBody = await readJsonBodyWithLimit<{
      contractId?: unknown;
    }>(req, 2048);

    if (!parsedBody.ok) {
      return attachBaseCookies(
        NextResponse.json(
          { error: parsedBody.error },
          { status: parsedBody.status, headers: NO_STORE_HEADERS }
        )
      );
    }

    const contractId =
      typeof parsedBody.data.contractId === "string"
        ? parsedBody.data.contractId.trim()
        : "";

    // If a valid Scan Pass is already active for this device (e.g. fulfilled by webhook before return), confirm immediately
    const activePass = resolveActiveScanPass(req, device.deviceId);
    if (
      activePass &&
      (!contractId || activePass.contractId === contractId)
    ) {
      const snapshot = getScanPassStatus({ req, deviceId: device.deviceId });
      const res = attachBaseCookies(
        NextResponse.json(
          {
            paid: true,
            dailyLimit: activePass.dailyLimit,
            usedToday: snapshot.usedToday,
            remainingDaily: snapshot.remainingDaily,
            expiresAt: activePass.expiresAt,
            durationDays: SCAN_PASS_DURATION_DAYS,
          },
          { headers: NO_STORE_HEADERS }
        )
      );
      res.headers.append(
        "Set-Cookie",
        buildScanPassCookieHeader({
          deviceId: activePass.deviceId,
          expiresAt: activePass.expiresAt,
          contractId: activePass.contractId,
        })
      );
      return res;
    }

    if (contractId && isValidContractId(contractId)) {
      const order = getScanPassOrder(contractId);
      if (order) {
        if (order.status === "failed") {
          return attachBaseCookies(
            NextResponse.json(
              { paid: false, status: "failed" },
              { headers: NO_STORE_HEADERS }
            )
          );
        }

        const isAlreadyPaid = order.status === "paid";
        const live = isAlreadyPaid
          ? { isPaid: true }
          : await getLavaInvoiceStatus(contractId);

        if (live?.isPaid) {
          const result = await fulfillScanPassOrder(contractId, device.deviceId);
          if (result.backgroundJob) {
            after(() => result.backgroundJob!);
          }
          if (result.fulfilled && result.expiresAt && result.order) {
            const snapshot = getScanPassStatus({
              req,
              deviceId: device.deviceId,
            });
            const res = attachBaseCookies(
              NextResponse.json(
                {
                  paid: true,
                  dailyLimit: PAID_DAILY_SCAN_LIMIT,
                  usedToday: snapshot.usedToday,
                  remainingDaily: Math.max(
                    0,
                    PAID_DAILY_SCAN_LIMIT - snapshot.usedToday
                  ),
                  expiresAt: result.expiresAt,
                  durationDays: SCAN_PASS_DURATION_DAYS,
                },
                { headers: NO_STORE_HEADERS }
              )
            );
            res.headers.append(
              "Set-Cookie",
              buildScanPassCookieHeader({
                deviceId: result.order.deviceId,
                expiresAt: result.expiresAt,
                contractId: result.order.contractId,
              })
            );
            return res;
          }
        }
      }
    }

    return attachBaseCookies(
      NextResponse.json(
        { paid: false, status: "pending" },
        { headers: NO_STORE_HEADERS }
      )
    );
  } catch (err) {
    await reportServerException(err, {
      source: "api_checkout_scan_pass_verify",
      pathname: "/api/checkout/scan-pass/verify",
      method: "POST",
      statusCode: 500,
    });
    return NextResponse.json(
      { error: "Failed to verify Scan Pass payment." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
