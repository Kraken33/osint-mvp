import { after, NextResponse } from "next/server";
import { reportServerException } from "@/lib/monitoring/errorTracker";
import { triggerDeepResearchJob } from "@/lib/osint/deepResearchRunner";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import { readJsonBodyWithLimit } from "@/lib/security/requestValidation";
import { isValidUuid } from "@/lib/security/urlSafety";
import {
  getTreeScan,
  sanitizeDeepJobForClient,
} from "@/lib/store/treeScanStore";

export const maxDuration = 180;

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };
const STALE_JOB_MS = 10 * 60 * 1000; // Allow retry if stuck in queued/running for >10 min

/**
 * Safely retries a failed (or timed-out) Deep Research job ONLY for scans
 * that have already been paid/upgraded to `deep_archive` or `full_dossier`.
 */
export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const ipRl = checkRateLimit("research_retry_ip", ip, 6, 10 * 60 * 1000);
    if (!ipRl.allowed) {
      return NextResponse.json(
        { error: "Too many retry attempts. Please try again later." },
        {
          status: 429,
          headers: {
            ...NO_STORE_HEADERS,
            "Retry-After": String(ipRl.retryAfterSec),
          },
        }
      );
    }

    const parsedBody = await readJsonBodyWithLimit<{ scanId?: unknown }>(
      req,
      4096
    );
    if (!parsedBody.ok) {
      return NextResponse.json(
        { error: parsedBody.error },
        { status: parsedBody.status, headers: NO_STORE_HEADERS }
      );
    }

    const scanId =
      typeof parsedBody.data.scanId === "string"
        ? parsedBody.data.scanId.trim()
        : "";
    if (!isValidUuid(scanId)) {
      return NextResponse.json(
        { error: "A valid scanId is required." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const scan = await getTreeScan(scanId, { fresh: true });
    if (!scan) {
      return NextResponse.json(
        { error: "Scan not found." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    if (scan.tier !== "deep_archive" && scan.tier !== "full_dossier") {
      return NextResponse.json(
        { error: "Report is not unlocked for Deep Research." },
        { status: 402, headers: NO_STORE_HEADERS }
      );
    }

    const isStaleActiveJob =
      (scan.deepJob.status === "queued" || scan.deepJob.status === "running") &&
      typeof scan.deepJob.startedAt === "number" &&
      Date.now() - scan.deepJob.startedAt > STALE_JOB_MS;

    const canRetry = scan.deepJob.status === "failed" || isStaleActiveJob;
    if (!canRetry) {
      return NextResponse.json(
        {
          error: "Deep research job is not in a retryable state.",
          tier: scan.tier,
          deepJob: sanitizeDeepJobForClient(scan.deepJob),
        },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }

    const scanRl = checkRateLimit(
      "research_retry_scan",
      scanId,
      3,
      60 * 60 * 1000
    );
    if (!scanRl.allowed) {
      return NextResponse.json(
        { error: "Retry limit reached for this report. Please try again later." },
        {
          status: 429,
          headers: {
            ...NO_STORE_HEADERS,
            "Retry-After": String(scanRl.retryAfterSec),
          },
        }
      );
    }

    const { backgroundJob } = await triggerDeepResearchJob(scanId, scan.tier);
    if (backgroundJob) {
      after(() => backgroundJob);
    }
    const updated = (await getTreeScan(scanId, { fresh: true })) ?? scan;

    return NextResponse.json(
      {
        tier: updated.tier,
        deepJob: sanitizeDeepJobForClient(updated.deepJob),
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    await reportServerException(err, {
      source: "api_tree_research_retry",
      pathname: "/api/tree-research-retry",
      method: "POST",
      statusCode: 500,
    });
    return NextResponse.json(
      { error: "Failed to retry deep research." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
