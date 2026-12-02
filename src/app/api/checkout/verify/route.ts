import { after, NextResponse } from "next/server";
import { reportServerException } from "@/lib/monitoring/errorTracker";
import { fulfillPaidLavaOrder } from "@/lib/payments/fulfillOrder";
import { getLavaInvoiceStatus } from "@/lib/payments/lavaClient";
import { getPaymentSession } from "@/lib/payments/lavaOrders";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import { readJsonBodyWithLimit } from "@/lib/security/requestValidation";
import { isValidContractId, isValidUuid } from "@/lib/security/urlSafety";
import {
  getTreeScan,
  sanitizeDeepJobForClient,
} from "@/lib/store/treeScanStore";
import { TIER_RANK, type PaidReportTier } from "@/lib/tree/treeTypes";

export const maxDuration = 180;

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit("checkout_verify", ip, 40, 5 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many verification requests. Please wait a moment." },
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
      contractId?: unknown;
      expectedTier?: unknown;
    }>(req, 4096);

    if (!parsedBody.ok) {
      return NextResponse.json(
        { error: parsedBody.error },
        { status: parsedBody.status, headers: NO_STORE_HEADERS }
      );
    }

    const body = parsedBody.data;
    const scanId = typeof body.scanId === "string" ? body.scanId.trim() : "";
    const contractId =
      typeof body.contractId === "string" ? body.contractId.trim() : "";
    const expectedTier: PaidReportTier | undefined =
      body.expectedTier === "deep_archive" ||
      body.expectedTier === "full_dossier"
        ? body.expectedTier
        : undefined;

    if (!isValidUuid(scanId)) {
      return NextResponse.json(
        { error: "A valid scanId is required." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const currentScan = await getTreeScan(scanId, { fresh: true });
    if (!currentScan) {
      return NextResponse.json(
        { error: "Research scan not found." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    // If the Lava.top webhook already upgraded the report, return immediately
    const alreadyUpgraded =
      expectedTier != null
        ? TIER_RANK[currentScan.tier] >= TIER_RANK[expectedTier]
        : TIER_RANK[currentScan.tier] >= TIER_RANK.deep_archive;

    if (alreadyUpgraded) {
      return NextResponse.json(
        {
          paid: true,
          tier: currentScan.tier,
          deepJob: sanitizeDeepJobForClient(currentScan.deepJob),
          fullReport: currentScan.fullReport,
          deepArchiveAddon: currentScan.deepArchiveAddon ?? null,
          fullDossierAddon: currentScan.fullDossierAddon ?? null,
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    // Otherwise actively verify the contractId directly against Lava.top API
    if (contractId && isValidContractId(contractId)) {
      const session = await getPaymentSession(contractId, { fresh: true });
      if (session && session.scanId === scanId) {
        if (session.status === "failed") {
          return NextResponse.json(
            { paid: false, status: "failed" },
            { headers: NO_STORE_HEADERS }
          );
        }

        const live = await getLavaInvoiceStatus(contractId);
        if (live?.isPaid) {
          const result = await fulfillPaidLavaOrder(contractId);
          if (result.backgroundJob) {
            after(() => result.backgroundJob!);
          }
          const scan =
            result.scan ?? (await getTreeScan(scanId, { fresh: true }));
          if (scan) {
            return NextResponse.json(
              {
                paid: true,
                tier: scan.tier,
                deepJob: sanitizeDeepJobForClient(scan.deepJob),
                fullReport: scan.fullReport,
                deepArchiveAddon: scan.deepArchiveAddon ?? null,
                fullDossierAddon: scan.fullDossierAddon ?? null,
              },
              { headers: NO_STORE_HEADERS }
            );
          }
        }
        return NextResponse.json(
          {
            paid: false,
            status: session.status === "paid" ? "paid" : "pending",
          },
          { headers: NO_STORE_HEADERS }
        );
      }
    }

    return NextResponse.json(
      {
        paid: false,
        status: "pending",
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    await reportServerException(err, {
      source: "api_checkout_verify",
      pathname: "/api/checkout/verify",
      method: "POST",
      statusCode: 500,
    });
    return NextResponse.json(
      { error: "Failed to verify payment status." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
