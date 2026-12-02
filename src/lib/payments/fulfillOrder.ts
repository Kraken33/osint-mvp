import { sendPaidReportEmail } from "@/lib/email/resendClient";
import { triggerDeepResearchJob } from "@/lib/osint/deepResearchRunner";
import {
  getPaymentSession,
  markPaymentSessionStatus,
} from "@/lib/payments/lavaOrders";
import {
  getTreeScan,
  upgradeTreeScanTier,
  type StoredTreeScan,
} from "@/lib/store/treeScanStore";

export interface FulfillOrderResult {
  fulfilled: boolean;
  alreadyPaid?: boolean;
  scan?: StoredTreeScan;
  backgroundJob?: Promise<void>;
  reason?: string;
}

// Per-contractId in-process mutex prevents race conditions when webhook and /api/checkout/verify arrive simultaneously
const globalForFulfillment = globalThis as typeof globalThis & {
  __rootsRadarInFlightFulfillments?: Map<string, Promise<FulfillOrderResult>>;
};

function getInFlightMap(): Map<string, Promise<FulfillOrderResult>> {
  if (!globalForFulfillment.__rootsRadarInFlightFulfillments) {
    globalForFulfillment.__rootsRadarInFlightFulfillments = new Map();
  }
  return globalForFulfillment.__rootsRadarInFlightFulfillments;
}

async function runFulfillment(contractId: string): Promise<FulfillOrderResult> {
  // Always read fresh from DB so we get any persisted userContext and accurate status
  const session = await getPaymentSession(contractId, { fresh: true });
  if (!session) {
    return { fulfilled: false, reason: "payment_session_not_found" };
  }

  if (session.status === "paid") {
    const existingScan = await getTreeScan(session.scanId, { fresh: true });
    return { fulfilled: true, alreadyPaid: true, scan: existingScan };
  }

  if (session.status === "failed") {
    return { fulfilled: false, reason: "payment_session_failed" };
  }

  // Keep userContext only in local stack frame before markPaymentSessionStatus wipes it from DB
  const transientUserContext = session.userContext;

  const { transitioned } = await markPaymentSessionStatus(contractId, "paid");
  if (!transitioned) {
    const latest = await getPaymentSession(contractId, { fresh: true });
    if (latest?.status === "paid") {
      const existingScan = await getTreeScan(session.scanId, { fresh: true });
      return { fulfilled: true, alreadyPaid: true, scan: existingScan };
    }
    return { fulfilled: false, reason: "payment_session_not_pending" };
  }

  const upgraded = await upgradeTreeScanTier(
    session.scanId,
    session.targetTier,
    session.amountEur,
    session.email
  );
  if (!upgraded) {
    return { fulfilled: false, reason: "tree_scan_not_found" };
  }

  const { backgroundJob: deepResearchJob } = await triggerDeepResearchJob(
    session.scanId,
    session.targetTier,
    transientUserContext
  );

  // Send private report link to buyer email asynchronously alongside Deep Research
  const emailPromise = sendPaidReportEmail({
    to: session.email,
    scanId: session.scanId,
    contractId,
    tier: session.targetTier,
    locale: upgraded.locale,
  }).then(() => undefined);

  const backgroundJob = deepResearchJob
    ? Promise.allSettled([emailPromise, deepResearchJob]).then(() => undefined)
    : emailPromise;

  const fresh = (await getTreeScan(session.scanId, { fresh: true })) ?? upgraded;
  return { fulfilled: true, alreadyPaid: false, scan: fresh, backgroundJob };
}

/**
 * Atomically and idempotently fulfills a confirmed Lava.top payment:
 * 1. Serializes concurrent fulfillments per contractId
 * 2. Atomically transitions payment_sessions pending -> paid (wiping user_context from DB)
 * 3. Upgrades tree_scans.tier
 * 4. Queues the asynchronous Deep Research + Vision OCR job
 */
export async function fulfillPaidLavaOrder(
  contractId: string
): Promise<FulfillOrderResult> {
  const inFlight = getInFlightMap();
  const existingPromise = inFlight.get(contractId);
  if (existingPromise) {
    return existingPromise;
  }

  const promise = runFulfillment(contractId).finally(() => {
    inFlight.delete(contractId);
  });
  inFlight.set(contractId, promise);
  return promise;
}
