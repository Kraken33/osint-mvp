import { setBoundedMapEntry } from "@/lib/security/requestValidation";
import { isValidContractId, isValidUuid } from "@/lib/security/urlSafety";
import { callSupabaseRpc, getSupabaseConfig } from "@/lib/store/supabaseClient";
import type {
  PaidReportTier,
  ReportTier,
  UserResearchContextInput,
} from "@/lib/tree/treeTypes";
import type { LavaCurrency } from "@/lib/payments/lavaClient";

export type PaymentSessionStatus = "pending" | "paid" | "failed";

export interface PaymentSessionRecord {
  contractId: string;
  scanId: string;
  fromTier: ReportTier;
  targetTier: Exclude<PaidReportTier, "basic">;
  amountEur: number;
  currency: LavaCurrency;
  email: string;
  status: PaymentSessionStatus;
  userContext?: UserResearchContextInput;
  createdAt: number;
  paidAt?: number;
}

interface DbPaymentSessionRow {
  contract_id: string;
  scan_id: string;
  from_tier: ReportTier;
  target_tier: Exclude<PaidReportTier, "basic">;
  amount_eur: number;
  currency: LavaCurrency;
  email: string;
  status: PaymentSessionStatus;
  user_context: UserResearchContextInput | null;
  created_at: string;
  paid_at: string | null;
}

const MAX_CACHED_SESSIONS = 200;
const SESSION_CACHE_TTL_MS = 1000 * 60 * 60 * 2; // 2 hours

const globalForPayments = globalThis as typeof globalThis & {
  __rootsRadarPendingPayments?: Map<string, PaymentSessionRecord>;
};

function getSessionMap(): Map<string, PaymentSessionRecord> {
  if (!globalForPayments.__rootsRadarPendingPayments) {
    globalForPayments.__rootsRadarPendingPayments = new Map();
  }
  return globalForPayments.__rootsRadarPendingPayments;
}

function pruneExpiredSessions(map: Map<string, PaymentSessionRecord>) {
  const now = Date.now();
  for (const [key, val] of map.entries()) {
    if (now - val.createdAt > SESSION_CACHE_TTL_MS) {
      map.delete(key);
    }
  }
}

function stripHeavyContextForRam(
  record: PaymentSessionRecord,
  hasSupabase: boolean
): PaymentSessionRecord {
  if (!hasSupabase) return record;
  // Never retain multi-MB base64 attachments in Node.js RAM when Supabase persists them.
  return {
    ...record,
    userContext: undefined,
  };
}

function rowToRecord(row: DbPaymentSessionRow): PaymentSessionRecord {
  return {
    contractId: row.contract_id,
    scanId: row.scan_id,
    fromTier: row.from_tier,
    targetTier: row.target_tier,
    amountEur: row.amount_eur,
    currency: row.currency,
    email: row.email,
    status: row.status,
    userContext: row.user_context ?? undefined,
    createdAt: Date.parse(row.created_at) || Date.now(),
    paidAt: row.paid_at ? Date.parse(row.paid_at) : undefined,
  };
}

export async function savePaymentSession(
  record: Omit<PaymentSessionRecord, "createdAt" | "status">
): Promise<PaymentSessionRecord> {
  const full: PaymentSessionRecord = {
    ...record,
    status: "pending",
    createdAt: Date.now(),
  };

  const hasSupabase = Boolean(getSupabaseConfig());
  const map = getSessionMap();
  pruneExpiredSessions(map);

  if (hasSupabase && isValidUuid(record.scanId)) {
    const saved = await callSupabaseRpc<DbPaymentSessionRow>(
      "rpc_create_payment_session",
      {
        p_contract_id: record.contractId,
        p_scan_id: record.scanId,
        p_from_tier: record.fromTier,
        p_target_tier: record.targetTier,
        p_amount_eur: record.amountEur,
        p_currency: record.currency,
        p_email: record.email,
        p_user_context: record.userContext ?? null,
      }
    );
    if (!saved) {
      // Fallback: keep userContext in bounded RAM cache only if DB write failed transiently
      setBoundedMapEntry(map, record.contractId, full, MAX_CACHED_SESSIONS);
      return full;
    }
  }

  setBoundedMapEntry(
    map,
    record.contractId,
    stripHeavyContextForRam(full, hasSupabase),
    MAX_CACHED_SESSIONS
  );

  return full;
}

export async function getPaymentSession(
  contractId: string,
  options?: { fresh?: boolean }
): Promise<PaymentSessionRecord | undefined> {
  if (!isValidContractId(contractId)) return undefined;

  const map = getSessionMap();
  pruneExpiredSessions(map);
  const cached = map.get(contractId);

  if (cached && !options?.fresh) {
    return cached;
  }

  const hasSupabase = Boolean(getSupabaseConfig());
  if (hasSupabase) {
    const rows = await callSupabaseRpc<DbPaymentSessionRow[]>(
      "rpc_get_payment_session",
      { p_contract_id: contractId }
    );
    const row = Array.isArray(rows) ? rows[0] : undefined;
    if (row) {
      const record = rowToRecord(row);
      setBoundedMapEntry(
        map,
        contractId,
        stripHeavyContextForRam(record, true),
        MAX_CACHED_SESSIONS
      );
      return record;
    }
  }

  return cached;
}

export async function markPaymentSessionStatus(
  contractId: string,
  status: PaymentSessionStatus
): Promise<{ record?: PaymentSessionRecord; transitioned: boolean }> {
  if (!isValidContractId(contractId)) {
    return { record: undefined, transitioned: false };
  }

  const hasSupabase = Boolean(getSupabaseConfig());
  const map = getSessionMap();

  if (hasSupabase) {
    const rows = await callSupabaseRpc<DbPaymentSessionRow[]>(
      "rpc_mark_payment_session_status",
      {
        p_contract_id: contractId,
        p_status: status,
      }
    );
    const row = Array.isArray(rows) ? rows[0] : undefined;
    if (row) {
      const updated = rowToRecord(row);
      setBoundedMapEntry(
        map,
        contractId,
        stripHeavyContextForRam(updated, true),
        MAX_CACHED_SESSIONS
      );
      return { record: updated, transitioned: true };
    }

    // No row returned -> either contractId doesn't exist or state transition was already consumed
    const current = await getPaymentSession(contractId, { fresh: true });
    return { record: current, transitioned: false };
  }

  // Local in-memory fallback when Supabase is not configured
  const existing = map.get(contractId);
  if (!existing) {
    return { record: undefined, transitioned: false };
  }
  if (existing.status !== "pending") {
    return { record: existing, transitioned: false };
  }

  existing.status = status;
  if (status === "paid") {
    existing.paidAt = Date.now();
  }
  if (status === "paid" || status === "failed") {
    existing.userContext = undefined;
  }
  setBoundedMapEntry(map, contractId, existing, MAX_CACHED_SESSIONS);
  return { record: existing, transitioned: true };
}
