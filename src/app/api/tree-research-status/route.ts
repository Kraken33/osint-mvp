import { NextResponse } from "next/server";
import { getTreeScan } from "@/lib/store/treeScanStore";
import type { TreeResearchStatusResponse } from "@/lib/tree/treeTypes";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const scanId = searchParams.get("scanId")?.trim() ?? "";

  if (!scanId) {
    return NextResponse.json(
      { error: "scanId query param is required." },
      { status: 400 }
    );
  }

  const entry = await getTreeScan(scanId, { fresh: true });
  if (!entry) {
    return NextResponse.json(
      { error: "Research scan not found." },
      { status: 404 }
    );
  }

  const response: TreeResearchStatusResponse = {
    scanId: entry.scanId,
    tier: entry.tier,
    deepJob: entry.deepJob,
    deepArchiveAddon: entry.deepArchiveAddon,
    fullDossierAddon: entry.fullDossierAddon,
  };

  return NextResponse.json(response);
}
