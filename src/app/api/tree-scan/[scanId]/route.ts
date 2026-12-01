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

  // Strictly preserve paywall: only include fullReport/addons when unlocked
  const response: TreeScanApiResponse = {
    scanId: entry.scanId,
    tier: entry.tier,
    unlocked: entry.unlocked,
    teaser: entry.teaser,
    deepJob: entry.deepJob,
    ...(entry.unlocked
      ? {
          fullReport: entry.fullReport,
          deepArchiveAddon: entry.deepArchiveAddon,
          fullDossierAddon: entry.fullDossierAddon,
        }
      : {}),
  };

  return NextResponse.json(response);
}
