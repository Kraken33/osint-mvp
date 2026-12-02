import { NextResponse } from "next/server";
import { triggerDeepResearchJob } from "@/lib/osint/deepResearchRunner";
import { getTreeScan } from "@/lib/store/treeScanStore";

export const maxDuration = 60;

/**
 * Safely retries a failed Deep Research job ONLY for scans that have already
 * been paid/upgraded to `deep_archive` or `full_dossier`.
 */
export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { scanId?: string };
    const scanId = typeof body.scanId === "string" ? body.scanId.trim() : "";
    if (!scanId) {
      return NextResponse.json(
        { error: "scanId is required." },
        { status: 400 }
      );
    }

    const scan = await getTreeScan(scanId, { fresh: true });
    if (!scan) {
      return NextResponse.json({ error: "Scan not found." }, { status: 404 });
    }

    if (scan.tier !== "deep_archive" && scan.tier !== "full_dossier") {
      return NextResponse.json(
        { error: "Report is not unlocked for Deep Research." },
        { status: 402 }
      );
    }

    triggerDeepResearchJob(scanId, scan.tier);
    const updated = (await getTreeScan(scanId, { fresh: true })) ?? scan;

    return NextResponse.json({
      tier: updated.tier,
      deepJob: updated.deepJob,
    });
  } catch (err) {
    console.error("POST /api/tree-research-retry error:", err);
    return NextResponse.json(
      { error: "Failed to retry deep research." },
      { status: 500 }
    );
  }
}
