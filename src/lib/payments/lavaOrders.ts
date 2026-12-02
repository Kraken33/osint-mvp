import { callSupabaseRpc } from "@/lib/store/supabaseClient";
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

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const globalForPayments = globalThis as typeof globalThis & {
  __rootsRadarPendingPayments?: Map<string, PaymentSessionRecord>;
};

function getSessionMap(): Map<string, PaymentSessionRecord> {
  if (!globalForPayments.__rootsRadarPendingPayments) {
    globalForPayments.__rootsRadarPendingPayments = new Map();
  }
  return globalForPayments.__rootsRadarPendingPayments;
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
  getSessionMap().set(record.contractId, full);

  if (UUID_REGEX.test(record.scanId)) {
    await callSupabaseRpc<DbPaymentSessionRow>("rpc_create_payment_session", {
      p_contract_id: record.contractId,
      p_scan_id: record.scanId,
      p_from_tier: record.fromTier,
      p_target_tier: record.targetTier,
      p_amount_eur: record.amountEur,
      p_currency: record.currency,
      p_email: record.email,
      p_user_context: record.userContext ?? null,
    });
  }

  return full;
}

export async function getPaymentSession(
  contractId: string
): Promise<PaymentSessionRecord | undefined> {
  const cached = getSessionMap().get(contractId);
  if (cached) return cached;

  const rows = await callSupabaseRpc<DbPaymentSessionRow[]>(
    "rpc_get_payment_session",
    { p_contract_id: contractId }
  );
  const row = Array.isArray(rows) ? rows[0] : undefined;
  if (!row) return undefined;

  const record = rowToRecord(row);
  getSessionMap().set(contractId, record);
  return record;
}

export async function markPaymentSessionStatus(
  contractId: string,
  status: PaymentSessionStatus
): Promise<PaymentSessionRecord | undefined> {
  const existing = await getPaymentSession(contractId);
  if (existing) {
    existing.status = status;
    if (status === "paid") {
      existing.paidAt = Date.now();
      existing.userContext = undefined;
    }
    getSessionMap().set(contractId, existing);
  }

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
    getSessionMap().set(contractId, updated);
    return updated;
  }

  return existing;
}
