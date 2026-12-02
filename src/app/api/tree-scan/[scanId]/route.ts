import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import { isValidUuid } from "@/lib/security/urlSafety";
import {
  getTreeScan,
  sanitizeDeepJobForClient,
} from "@/lib/store/treeScanStore";
import type { TreeScanApiResponse } from "@/lib/tree/treeTypes";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };

export async function GET(
  req: Request,
  context: { params: Promise<{ scanId: string }> }
) {
  const ip = getClientIp(req);
  const rl = checkRateLimit("tree_scan_get", ip, 60, 5 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again shortly." },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          "Retry-After": String(rl.retryAfterSec),
        },
      }
    );
  }

  const { scanId } = await context.params;
  const cleanId = scanId?.trim() ?? "";

  if (!isValidUuid(cleanId)) {
    return NextResponse.json(
      { error: "A valid scanId is required." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const entry = await getTreeScan(cleanId, { fresh: true });
  if (!entry) {
    return NextResponse.json(
      { error: "Saved report not found." },
      { status: 404, headers: NO_STORE_HEADERS }
    );
  }

  const hasPaidDeepTier =
    entry.tier === "deep_archive" || entry.tier === "full_dossier";

  const targetIds =
    entry.teaser.intent === "genealogy"
      ? new Set(["gwar_ww1", "yandex_archive", "openlist_browse"])
      : new Set(["openlist_browse", "pamyat_naroda", "gwar_ww1"]);
  const preferredFreeLinks = entry.fullReport.deepLinks.filter((l) =>
    targetIds.has(l.id)
  );
  const freeLinks =
    preferredFreeLinks.length > 0
      ? preferredFreeLinks.slice(0, 3)
      : entry.fullReport.deepLinks.slice(0, 3);

  const response: TreeScanApiResponse = {
    scanId: entry.scanId,
    tier: entry.tier === "locked" ? "basic" : entry.tier,
    unlocked: true,
    teaser: entry.teaser,
    deepJob: sanitizeDeepJobForClient(entry.deepJob),
    fullReport: {
      ...entry.fullReport,
      leads: hasPaidDeepTier
        ? entry.fullReport.leads
        : entry.fullReport.leads.slice(0, 5),
      archiveGuides: hasPaidDeepTier ? entry.fullReport.archiveGuides : [],
      deepLinks: hasPaidDeepTier ? entry.fullReport.deepLinks : freeLinks,
    },
    ...(hasPaidDeepTier
      ? {
          deepArchiveAddon: entry.deepArchiveAddon,
          fullDossierAddon: entry.fullDossierAddon,
        }
      : {}),
  };

  return NextResponse.json(response, { headers: NO_STORE_HEADERS });
}
