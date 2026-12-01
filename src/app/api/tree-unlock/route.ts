import { NextResponse } from "next/server";
import { triggerDeepResearchJob } from "@/lib/osint/deepResearchRunner";
import {
  getTreeScan,
  upgradeTreeScanTier,
} from "@/lib/store/treeScanStore";
import {
  getUpgradeDeltaEur,
  type PaidReportTier,
  type TreeUnlockApiResponse,
} from "@/lib/tree/treeTypes";

export const maxDuration = 60;

function parseTier(raw: unknown): PaidReportTier {
  if (raw === "deep_archive" || raw === "full_dossier" || raw === "basic") {
    return raw;
  }
  return "basic";
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      scanId?: string;
      targetTier?: string;
      email?: string;
    };
    const scanId = typeof body.scanId === "string" ? body.scanId.trim() : "";
    const targetTier = parseTier(body.targetTier);
    const email = typeof body.email === "string" ? body.email.trim() : undefined;

    if (!scanId) {
      return NextResponse.json(
        { error: "scanId is required." },
        { status: 400 }
      );
    }

    const before = await getTreeScan(scanId, { fresh: true });
    if (!before) {
      return NextResponse.json(
        { error: "Research scan not found. Please run a new scan." },
        { status: 404 }
      );
    }

    const chargedEur = getUpgradeDeltaEur(before.tier, targetTier);
    const entry = await upgradeTreeScanTier(
      scanId,
      targetTier,
      chargedEur,
      email
    );
    if (!entry) {
      return NextResponse.json(
        { error: "Failed to upgrade report tier." },
        { status: 500 }
      );
    }

    // Kick off asynchronous Perplexity / Gemini Deep Research for 10 € & 20 € tiers
    if (targetTier === "deep_archive" || targetTier === "full_dossier") {
      await triggerDeepResearchJob(scanId, targetTier);
    }

    const updated = (await getTreeScan(scanId)) ?? entry;

    const response: TreeUnlockApiResponse = {
      scanId: updated.scanId,
      tier: updated.tier === "locked" ? "basic" : updated.tier,
      unlocked: true,
      chargedEur,
      fullReport: updated.fullReport,
      deepJob: updated.deepJob,
      deepArchiveAddon: updated.deepArchiveAddon,
      fullDossierAddon: updated.fullDossierAddon,
    };

    return NextResponse.json(response);
  } catch (err) {
    console.error("Tree unlock route error:", err);
    return NextResponse.json(
      { error: "Failed to unlock tree research report." },
      { status: 500 }
    );
  }
}
