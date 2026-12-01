import { NextResponse } from "next/server";
import { getTreeScan } from "@/lib/store/treeScanStore";
import type { TreeScanApiResponse } from "@/lib/tree/treeTypes";

export async function GET(
  _req: Request,
  context: { params: Promise<{ scanId: string }> }
) {
  const { scanId } = await context.params;
  const cleanId = scanId?.trim() ?? "";

  if (!cleanId) {
    return NextResponse.json({ error: "scanId is required." }, { status: 400 });
  }

  const entry = await getTreeScan(cleanId, { fresh: true });
  if (!entry) {
    return NextResponse.json(
      { error: "Saved report not found." },
      { status: 404 }
    );
  }

  const hasPaidDeepTier =
    entry.tier === "deep_archive" || entry.tier === "full_dossier";

  const response: TreeScanApiResponse = {
    scanId: entry.scanId,
    tier: entry.tier === "locked" ? "basic" : entry.tier,
    unlocked: true,
    teaser: entry.teaser,
    deepJob: entry.deepJob,
    fullReport: {
      ...entry.fullReport,
      leads: hasPaidDeepTier
        ? entry.fullReport.leads
        : entry.fullReport.leads.slice(0, 2),
      archiveGuides: hasPaidDeepTier ? entry.fullReport.archiveGuides : [],
      deepLinks: hasPaidDeepTier ? entry.fullReport.deepLinks : [],
    },
    ...(hasPaidDeepTier
      ? {
          deepArchiveAddon: entry.deepArchiveAddon,
          fullDossierAddon: entry.fullDossierAddon,
        }
      : {}),
  };

  return NextResponse.json(response);
}
