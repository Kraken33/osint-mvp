import { after, NextResponse } from "next/server";
import {
  reportApiFailure,
  reportServerException,
} from "@/lib/monitoring/errorTracker";
import { fulfillPaidLavaOrder } from "@/lib/payments/fulfillOrder";
import { fulfillScanPassOrder } from "@/lib/payments/fulfillScanPass";
import {
  isLavaStatusPaid,
  verifyLavaWebhookApiKey,
} from "@/lib/payments/lavaClient";
import { markPaymentSessionStatus } from "@/lib/payments/lavaOrders";
import { readJsonBodyWithLimit } from "@/lib/security/requestValidation";
import {
  isScanPassOrder,
  markScanPassOrderFailed,
} from "@/lib/security/scanQuota";
import { isValidContractId } from "@/lib/security/urlSafety";

export const maxDuration = 180;

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function POST(req: Request) {
  try {
    const receivedKey =
      req.headers.get("x-api-key") || req.headers.get("X-Api-Key");

    if (!verifyLavaWebhookApiKey(receivedKey)) {
      reportApiFailure({
        provider: "lava",
        operation: "webhook_unauthorized",
        statusCode: 401,
        detail: "Lava webhook rejected: invalid X-Api-Key",
        severity: "warning",
        throttleMs: 300_000,
      });
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    const parsedBody = await readJsonBodyWithLimit<Record<string, unknown>>(
      req,
      64 * 1024
    );
    if (!parsedBody.ok) {
      return NextResponse.json(
        { error: parsedBody.error },
        { status: parsedBody.status, headers: NO_STORE_HEADERS }
      );
    }

    const payload = parsedBody.data;

    const eventType = String(
      payload.eventType || payload.event || payload.type || ""
    )
      .trim()
      .toLowerCase();

    const contractId = String(
      payload.contractId ||
        payload.invoiceId ||
        payload.id ||
        ""
    ).trim();

    const rawStatus = String(payload.status || "").trim().toLowerCase();

    if (!isValidContractId(contractId)) {
      return NextResponse.json(
        { ok: true, ignored: "invalid_contract_id" },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    }

    // Evaluate failure/cancellation events BEFORE success checks so conflicting payloads never unlock
    if (
      eventType === "payment.failed" ||
      rawStatus === "failed" ||
      rawStatus === "cancelled" ||
      rawStatus === "canceled" ||
      rawStatus === "expired"
    ) {
      if (isScanPassOrder(contractId)) {
        markScanPassOrderFailed(contractId);
      } else {
        await markPaymentSessionStatus(contractId, "failed");
      }
      return NextResponse.json(
        { ok: true, status: "failed" },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    }

    if (
      eventType === "payment.success" ||
      (!eventType && isLavaStatusPaid(rawStatus))
    ) {
      if (isScanPassOrder(contractId)) {
        const passResult = await fulfillScanPassOrder(contractId);
        if (passResult.backgroundJob) {
          after(() => passResult.backgroundJob!);
        }
        console.log("Lava webhook scan_pass payment.success processed:", {
          contractId,
          fulfilled: passResult.fulfilled,
          alreadyPaid: passResult.alreadyPaid,
          reason: passResult.reason,
        });
        return NextResponse.json(
          { ok: true, fulfilled: passResult.fulfilled, kind: "scan_pass" },
          { status: 200, headers: NO_STORE_HEADERS }
        );
      }

      const result = await fulfillPaidLavaOrder(contractId);
      if (result.backgroundJob) {
        after(() => result.backgroundJob!);
      }
      console.log("Lava webhook payment.success processed:", {
        contractId,
        fulfilled: result.fulfilled,
        alreadyPaid: result.alreadyPaid,
        reason: result.reason,
      });
      return NextResponse.json(
        { ok: true, fulfilled: result.fulfilled },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      { ok: true, ignored: "unhandled_event" },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    await reportServerException(err, {
      source: "api_webhooks_lava",
      pathname: "/api/webhooks/lava",
      method: "POST",
      statusCode: 500,
      immediate: true,
    });
    return NextResponse.json(
      { error: "Webhook processing error" },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
