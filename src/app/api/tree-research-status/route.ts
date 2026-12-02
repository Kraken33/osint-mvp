import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import { isValidUuid } from "@/lib/security/urlSafety";
import {
  getTreeScan,
  sanitizeDeepJobForClient,
} from "@/lib/store/treeScanStore";
import type { TreeResearchStatusResponse } from "@/lib/tree/treeTypes";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };

export async function GET(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit("research_status", ip, 180, 5 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many status requests. Please slow down." },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          "Retry-After": String(rl.retryAfterSec),
        },
      }
    );
  }

  const { searchParams } = new URL(req.url);
  const scanId = searchParams.get("scanId")?.trim() ?? "";

  if (!isValidUuid(scanId)) {
    return NextResponse.json(
      { error: "A valid scanId query param is required." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const entry = await getTreeScan(scanId, { fresh: true });
  if (!entry) {
    return NextResponse.json(
      { error: "Research scan not found." },
      { status: 404, headers: NO_STORE_HEADERS }
    );
  }

  const hasPaidDeepTier =
    entry.tier === "deep_archive" || entry.tier === "full_dossier";

  const response: TreeResearchStatusResponse = {
    scanId: entry.scanId,
    tier: entry.tier,
    deepJob: sanitizeDeepJobForClient(entry.deepJob),
    ...(hasPaidDeepTier
      ? {
          deepArchiveAddon: entry.deepArchiveAddon,
          fullDossierAddon: entry.fullDossierAddon,
        }
      : {}),
  };

  return NextResponse.json(response, { headers: NO_STORE_HEADERS });
}
