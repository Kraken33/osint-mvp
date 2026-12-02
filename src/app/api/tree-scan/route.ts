import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { runDiyMiniResearch } from "@/lib/osint/miniResearch";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import {
  readJsonBodyWithLimit,
  sanitizeFamilyTreeInput,
} from "@/lib/security/requestValidation";
import {
  createIdleDeepJob,
  sanitizeDeepJobForClient,
  saveTreeScan,
} from "@/lib/store/treeScanStore";
import {
  hasPersonAnyName,
  type ReportTier,
  type TreeScanApiResponse,
} from "@/lib/tree/treeTypes";
import type { Locale } from "@/lib/types";

export const maxDuration = 60;

const MAX_TREE_SCAN_BODY_BYTES = 32 * 1024; // 32 KB
const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit("tree_scan", ip, 10, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many scans in a short time. Please wait a few minutes." },
        {
          status: 429,
          headers: {
            ...NO_STORE_HEADERS,
            "Retry-After": String(rl.retryAfterSec),
          },
        }
      );
    }

    const parsedBody = await readJsonBodyWithLimit<{
      tree?: unknown;
      locale?: unknown;
    }>(req, MAX_TREE_SCAN_BODY_BYTES);

    if (!parsedBody.ok) {
      return NextResponse.json(
        { error: parsedBody.error },
        { status: parsedBody.status, headers: NO_STORE_HEADERS }
      );
    }

    const body = parsedBody.data;
    const tree = sanitizeFamilyTreeInput(body.tree);
    const locale: Locale =
      body.locale === "ru" || body.locale === "uk" ? body.locale : "en";

    if (!tree) {
      return NextResponse.json(
        { error: "Family tree payload is required." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const filled = Object.values(tree).filter(hasPersonAnyName);
    if (filled.length === 0) {
      return NextResponse.json(
        { error: "Please enter at least one ancestor name or birthplace." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const { teaser, fullReport } = await runDiyMiniResearch(tree, locale);

    // Primary scan report is completely FREE ("basic" tier) to maximize trust & warm up to Deep Research.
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
      deepJob: sanitizeDeepJobForClient(deepJob),
      fullReport: {
        ...fullReport,
        leads: fullReport.leads.slice(0, 2),
        archiveGuides: [],
        deepLinks: [],
      },
    };

    return NextResponse.json(response, { headers: NO_STORE_HEADERS });
  } catch (err) {
    console.error("Tree scan route error:", err);
    return NextResponse.json(
      { error: "Failed to run live roots research." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
