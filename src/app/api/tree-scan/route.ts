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

    const hasLockedFindings =
      fullReport.leads.length > 0 ||
      fullReport.borderFindings.length > 0 ||
      fullReport.archiveGuides.length > 0;

    const initialTier: ReportTier = hasLockedFindings ? "locked" : "basic";
    const deepJob = createIdleDeepJob();

    const scanId = randomUUID();
    await saveTreeScan({
      scanId,
      tree,
      locale,
      tier: initialTier,
      unlocked: !hasLockedFindings,
      teaser,
      fullReport,
      deepJob,
      createdAt: Date.now(),
    });

    const response: TreeScanApiResponse = {
      scanId,
      tier: initialTier,
      unlocked: !hasLockedFindings,
      teaser,
      deepJob,
      ...(hasLockedFindings ? {} : { fullReport }),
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
