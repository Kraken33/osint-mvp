import { sendScanPassEmail } from "@/lib/email/resendClient";
import {
  activateScanPassForOrder,
  getScanPassOrder,
  PAID_DAILY_SCAN_LIMIT,
  SCAN_PASS_DURATION_DAYS,
  type ScanPassOrderEntry,
} from "@/lib/security/scanQuota";

export interface FulfillScanPassResult {
  fulfilled: boolean;
  alreadyPaid?: boolean;
  order?: ScanPassOrderEntry;
  expiresAt?: number;
  dailyLimit: number;
  durationDays: number;
  backgroundJob?: Promise<void>;
  reason?: string;
}

const globalForScanPassFulfillment = globalThis as typeof globalThis & {
  __rootsRadarInFlightScanPasses?: Map<string, Promise<FulfillScanPassResult>>;
};

function getInFlightMap(): Map<string, Promise<FulfillScanPassResult>> {
  if (!globalForScanPassFulfillment.__rootsRadarInFlightScanPasses) {
    globalForScanPassFulfillment.__rootsRadarInFlightScanPasses = new Map();
  }
  return globalForScanPassFulfillment.__rootsRadarInFlightScanPasses;
}

async function runScanPassFulfillment(
  contractId: string,
  overrideDeviceId?: string
): Promise<FulfillScanPassResult> {
  const existing = getScanPassOrder(contractId);
  if (!existing) {
    return {
      fulfilled: false,
      dailyLimit: PAID_DAILY_SCAN_LIMIT,
      durationDays: SCAN_PASS_DURATION_DAYS,
      reason: "scan_pass_order_not_found",
    };
  }

  if (existing.status === "failed") {
    return {
      fulfilled: false,
      order: existing,
      dailyLimit: PAID_DAILY_SCAN_LIMIT,
      durationDays: SCAN_PASS_DURATION_DAYS,
      reason: "scan_pass_order_failed",
    };
  }

  const res = activateScanPassForOrder(contractId, overrideDeviceId);
  if (!res.activated || !res.order || !res.expiresAt) {
    return {
      fulfilled: false,
      dailyLimit: PAID_DAILY_SCAN_LIMIT,
      durationDays: SCAN_PASS_DURATION_DAYS,
      reason: "scan_pass_activation_failed",
    };
  }

  if (res.alreadyPaid) {
    return {
      fulfilled: true,
      alreadyPaid: true,
      order: res.order,
      expiresAt: res.expiresAt,
      dailyLimit: PAID_DAILY_SCAN_LIMIT,
      durationDays: SCAN_PASS_DURATION_DAYS,
    };
  }

  // Send transactional confirmation email only once (no Deep Research triggered!)
  const backgroundJob = sendScanPassEmail({
    to: res.order.email,
    contractId,
    locale: res.order.locale,
    dailyLimit: PAID_DAILY_SCAN_LIMIT,
    durationDays: SCAN_PASS_DURATION_DAYS,
    expiresAt: res.expiresAt,
  }).then(() => undefined);

  return {
    fulfilled: true,
    alreadyPaid: false,
    order: res.order,
    expiresAt: res.expiresAt,
    dailyLimit: PAID_DAILY_SCAN_LIMIT,
    durationDays: SCAN_PASS_DURATION_DAYS,
    backgroundJob,
  };
}

/**
 * Atomically and idempotently fulfills a confirmed €5 Scan Pass payment:
 * unlocks up to 20 live scans/day for 7 days on the buyer's browser/device
 * without launching Deep Research on any previous report.
 */
export async function fulfillScanPassOrder(
  contractId: string,
  overrideDeviceId?: string
): Promise<FulfillScanPassResult> {
  const inFlight = getInFlightMap();
  const existing = inFlight.get(contractId);
  if (existing) {
    const result = await existing;
    if (result.fulfilled && overrideDeviceId) {
      activateScanPassForOrder(contractId, overrideDeviceId);
    }
    return result;
  }

  const promise = runScanPassFulfillment(contractId, overrideDeviceId).finally(
    () => {
      inFlight.delete(contractId);
    }
  );
  inFlight.set(contractId, promise);
  return promise;
}
