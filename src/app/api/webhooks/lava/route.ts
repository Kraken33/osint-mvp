import { after, NextResponse } from "next/server";
import { fulfillPaidLavaOrder } from "@/lib/payments/fulfillOrder";
import {
  isLavaStatusPaid,
  verifyLavaWebhookApiKey,
} from "@/lib/payments/lavaClient";
import { markPaymentSessionStatus } from "@/lib/payments/lavaOrders";
import { readJsonBodyWithLimit } from "@/lib/security/requestValidation";
import { isValidContractId } from "@/lib/security/urlSafety";

export const maxDuration = 180;

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function POST(req: Request) {
  try {
    const receivedKey =
      req.headers.get("x-api-key") || req.headers.get("X-Api-Key");

    if (!verifyLavaWebhookApiKey(receivedKey)) {
      console.warn("Lava webhook rejected: invalid X-Api-Key");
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
      await markPaymentSessionStatus(contractId, "failed");
      return NextResponse.json(
        { ok: true, status: "failed" },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    }

    if (
      eventType === "payment.success" ||
      (!eventType && isLavaStatusPaid(rawStatus))
    ) {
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
    console.error("POST /api/webhooks/lava error:", err);
    return NextResponse.json(
      { error: "Webhook processing error" },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
