import { NextResponse } from "next/server";
import { fulfillPaidLavaOrder } from "@/lib/payments/fulfillOrder";
import {
  isLavaStatusPaid,
  verifyLavaWebhookApiKey,
} from "@/lib/payments/lavaClient";
import { markPaymentSessionStatus } from "@/lib/payments/lavaOrders";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const receivedKey =
      req.headers.get("x-api-key") || req.headers.get("X-Api-Key");

    if (!verifyLavaWebhookApiKey(receivedKey)) {
      console.warn("Lava webhook rejected: invalid X-Api-Key");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = (await req.json().catch(() => ({}))) as Record<
      string,
      unknown
    >;

    const eventType = String(
      payload.eventType || payload.event || payload.type || ""
    )
      .trim()
      .toLowerCase();

    const contractId = String(
      payload.contractId ||
        payload.parentContractId ||
        payload.invoiceId ||
        payload.id ||
        ""
    ).trim();

    const rawStatus = String(payload.status || "").trim().toLowerCase();

    if (!contractId) {
      return NextResponse.json(
        { ok: true, ignored: "missing_contract_id" },
        { status: 200 }
      );
    }

    if (
      eventType === "payment.success" ||
      eventType === "subscription.recurring.payment.success" ||
      isLavaStatusPaid(rawStatus)
    ) {
      const result = await fulfillPaidLavaOrder(contractId);
      console.log("Lava webhook payment.success processed:", {
        contractId,
        fulfilled: result.fulfilled,
        alreadyPaid: result.alreadyPaid,
        reason: result.reason,
      });
      return NextResponse.json(
        { ok: true, fulfilled: result.fulfilled },
        { status: 200 }
      );
    }

    if (
      eventType === "payment.failed" ||
      rawStatus === "failed" ||
      rawStatus === "cancelled" ||
      rawStatus === "expired"
    ) {
      await markPaymentSessionStatus(contractId, "failed");
      return NextResponse.json({ ok: true, status: "failed" }, { status: 200 });
    }

    return NextResponse.json(
      { ok: true, ignored: eventType || rawStatus || "unknown_event" },
      { status: 200 }
    );
  } catch (err) {
    console.error("POST /api/webhooks/lava error:", err);
    return NextResponse.json(
      { error: "Webhook processing error" },
      { status: 500 }
    );
  }
}
