import { NextResponse } from "next/server";
import { markScanUnlocked } from "@/lib/store/scanStore";
import type { UnlockApiResponse } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { scanId?: string; mode?: string };
    const scanId = typeof body.scanId === "string" ? body.scanId.trim() : "";

    if (!scanId) {
      return NextResponse.json(
        { error: "scanId is required." },
        { status: 400 }
      );
    }

    const entry = markScanUnlocked(scanId);
    if (!entry) {
      return NextResponse.json(
        { error: "Scan not found or expired. Please run a new free scan." },
        { status: 404 }
      );
    }

    const response: UnlockApiResponse = {
      scanId: entry.scanId,
      unlocked: true,
      fullPayload: entry.fullPayload,
    };

    return NextResponse.json(response);
  } catch {
    return NextResponse.json(
      { error: "Failed to unlock report." },
      { status: 500 }
    );
  }
}
