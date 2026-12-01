import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { runDiyMiniResearch } from "@/lib/osint/miniResearch";
import {
  createIdleDeepJob,
  saveTreeScan,
} from "@/lib/store/treeScanStore";
import {
  hasPersonAnyName,
  type FamilyTreeState,
  type ReportTier,
  type TreeScanApiResponse,
} from "@/lib/tree/treeTypes";
import type { Locale } from "@/lib/types";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      tree?: FamilyTreeState;
      locale?: Locale;
    };

    const tree = body.tree;
    const locale: Locale =
      body.locale === "ru" || body.locale === "uk" ? body.locale : "en";

    if (!tree || typeof tree !== "object") {
      return NextResponse.json(
        { error: "Family tree payload is required." },
        { status: 400 }
      );
    }

    const filled = Object.values(tree).filter(hasPersonAnyName);
    if (filled.length === 0) {
      return NextResponse.json(
        { error: "Please enter at least one ancestor name or birthplace." },
        { status: 400 }
      );
    }

    const { teaser, fullReport } = await runDiyMiniResearch(tree, locale);

    // Primary scan report is completely FREE ("basic" tier) to maximize trust & warm up to €10 / €20 Deep Research.
    // Gated portal deepLinks remain part of the €10 / €20 Deep Archive upgrade.
    const initialTier: ReportTier = "basic";
    const deepJob = createIdleDeepJob();

    const scanId = randomUUID();
    await saveTreeScan({
      scanId,
      tree,
      locale,
      tier: initialTier,
      unlocked: true,
      teaser,
      fullReport,
      deepJob,
      createdAt: Date.now(),
    });

    const response: TreeScanApiResponse = {
      scanId,
      tier: initialTier,
      unlocked: true,
      teaser,
      deepJob,
      fullReport: {
        ...fullReport,
        // Free preview: show top 2 real verified leads + clean historical borders + AI gap analysis.
        // Remaining leads, exact archive guides, and gated deepLinks unlock in €10 / €20 tiers.
        leads: fullReport.leads.slice(0, 2),
        archiveGuides: [],
        deepLinks: [],
      },
    };

    return NextResponse.json(response);
  } catch (err) {
    console.error("Tree scan route error:", err);
    return NextResponse.json(
      { error: "Failed to run live roots research." },
      { status: 500 }
    );
  }
}
