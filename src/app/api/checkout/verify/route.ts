import { NextResponse } from "next/server";
import { fulfillPaidLavaOrder } from "@/lib/payments/fulfillOrder";
import { getLavaInvoiceStatus } from "@/lib/payments/lavaClient";
import { getPaymentSession } from "@/lib/payments/lavaOrders";
import { getTreeScan } from "@/lib/store/treeScanStore";
import { TIER_RANK, type PaidReportTier } from "@/lib/tree/treeTypes";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      scanId?: string;
      contractId?: string;
      expectedTier?: string;
    };

    const scanId = typeof body.scanId === "string" ? body.scanId.trim() : "";
    const contractId =
      typeof body.contractId === "string" ? body.contractId.trim() : "";
    const expectedTier: PaidReportTier | undefined =
      body.expectedTier === "deep_archive" ||
      body.expectedTier === "full_dossier"
        ? body.expectedTier
        : undefined;

    if (!scanId) {
      return NextResponse.json(
        { error: "scanId is required." },
        { status: 400 }
      );
    }

    const currentScan = await getTreeScan(scanId, { fresh: true });
    if (!currentScan) {
      return NextResponse.json(
        { error: "Research scan not found." },
        { status: 404 }
      );
    }

    // If the Lava.top webhook already upgraded the report, return immediately
    const alreadyUpgraded =
      expectedTier != null
        ? TIER_RANK[currentScan.tier] >= TIER_RANK[expectedTier]
        : TIER_RANK[currentScan.tier] >= TIER_RANK.deep_archive;

    if (alreadyUpgraded) {
      return NextResponse.json({
        paid: true,
        tier: currentScan.tier,
        deepJob: currentScan.deepJob,
        fullReport: currentScan.fullReport,
        deepArchiveAddon: currentScan.deepArchiveAddon ?? null,
        fullDossierAddon: currentScan.fullDossierAddon ?? null,
      });
    }

    // Otherwise actively verify the contractId directly against Lava.top API
    if (contractId) {
      const session = await getPaymentSession(contractId);
      if (session && session.scanId === scanId) {
        const live = await getLavaInvoiceStatus(contractId);
        if (live?.isPaid) {
          const result = await fulfillPaidLavaOrder(contractId);
          const scan = result.scan ?? (await getTreeScan(scanId, { fresh: true }));
          if (scan) {
            return NextResponse.json({
              paid: true,
              tier: scan.tier,
              deepJob: scan.deepJob,
              fullReport: scan.fullReport,
              deepArchiveAddon: scan.deepArchiveAddon ?? null,
              fullDossierAddon: scan.fullDossierAddon ?? null,
            });
          }
        }
        return NextResponse.json({
          paid: false,
          status: live?.status || session.status,
        });
      }
    }

    return NextResponse.json({
      paid: false,
      status: "pending",
    });
  } catch (err) {
    console.error("POST /api/checkout/verify error:", err);
    return NextResponse.json(
      { error: "Failed to verify payment status." },
      { status: 500 }
    );
  }
}
