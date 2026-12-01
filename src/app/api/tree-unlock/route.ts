import { NextResponse } from "next/server";
import { markTreeScanUnlocked } from "@/lib/store/treeScanStore";
import type { TreeUnlockApiResponse } from "@/lib/tree/treeTypes";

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

    const entry = markTreeScanUnlocked(scanId);
    if (!entry) {
      return NextResponse.json(
        { error: "Research scan not found or expired. Please run a new scan." },
        { status: 404 }
      );
    }

    const response: TreeUnlockApiResponse = {
      scanId: entry.scanId,
      unlocked: true,
      fullReport: entry.fullReport,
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
