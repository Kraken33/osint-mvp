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
  reason?: string;
}

/**
 * Idempotently fulfills a confirmed Lava.top payment:
 * 1. Marks the payment session as `paid` (and wipes transient uploaded files from DB)
 * 2. Upgrades `tree_scans.tier`
 * 3. Starts the asynchronous Deep Research + Vision OCR job
 */
export async function fulfillPaidLavaOrder(
  contractId: string
): Promise<FulfillOrderResult> {
  const session = await getPaymentSession(contractId);
  if (!session) {
    return { fulfilled: false, reason: "payment_session_not_found" };
  }

  if (session.status === "paid") {
    const existingScan = await getTreeScan(session.scanId, { fresh: true });
    return { fulfilled: true, alreadyPaid: true, scan: existingScan };
  }

  // Keep userContext in local memory before markPaymentSessionStatus wipes it from DB
  const transientUserContext = session.userContext;

  await markPaymentSessionStatus(contractId, "paid");

  const upgraded = await upgradeTreeScanTier(
    session.scanId,
    session.targetTier,
    session.amountEur,
    session.email
  );
  if (!upgraded) {
    return { fulfilled: false, reason: "tree_scan_not_found" };
  }

  triggerDeepResearchJob(
    session.scanId,
    session.targetTier,
    transientUserContext
  );

  const fresh = (await getTreeScan(session.scanId, { fresh: true })) ?? upgraded;
  return { fulfilled: true, alreadyPaid: false, scan: fresh };
}
