import { trackEvent } from "@/lib/analytics/track";
import type {
  LavaCurrency,
  LavaPaymentMethod,
} from "@/lib/payments/lavaClient";
import type {
  PaidReportTier,
  UserResearchContextInput,
} from "@/lib/tree/treeTypes";
import type { Locale } from "@/lib/types";

export const PENDING_CONTRACT_STORAGE_PREFIX = "roots_radar_lava_contract_";
export const ACTIVE_CHECKOUT_STORAGE_KEY = "roots_radar_active_checkout_v1";
export const LAST_REPORT_STORAGE_KEY = "roots_radar_last_report_v1";

const PENDING_CHECKOUT_MAX_AGE_MS = 24 * 60 * 60 * 1000; // 24 hours
const LAST_REPORT_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export interface PendingCheckoutRecord {
  scanId: string;
  contractId: string;
  targetTier: PaidReportTier;
  amountEur: number;
  currency: LavaCurrency;
  createdAt: number;
}

export interface StoredLastReportRecord {
  scanId: string;
  updatedAt: number;
}

export function saveLastReportId(scanId: string): void {
  if (!scanId || typeof window === "undefined") return;
  try {
    const payload: StoredLastReportRecord = {
      scanId,
      updatedAt: Date.now(),
    };
    window.localStorage.setItem(
      LAST_REPORT_STORAGE_KEY,
      JSON.stringify(payload)
    );
  } catch {
    // Ignore storage restrictions
  }
}

export function readLastReportId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LAST_REPORT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredLastReportRecord>;
    if (
      typeof parsed.scanId === "string" &&
      parsed.scanId.trim() &&
      typeof parsed.updatedAt === "number" &&
      Date.now() - parsed.updatedAt < LAST_REPORT_MAX_AGE_MS
    ) {
      return parsed.scanId.trim();
    }
    window.localStorage.removeItem(LAST_REPORT_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return null;
}

export function savePendingCheckout(record: PendingCheckoutRecord): void {
  if (typeof window === "undefined") return;
  const serialized = JSON.stringify(record);
  try {
    window.sessionStorage.setItem(
      `${PENDING_CONTRACT_STORAGE_PREFIX}${record.scanId}`,
      serialized
    );
  } catch {
    // Ignore sessionStorage restrictions
  }
  try {
    window.localStorage.setItem(ACTIVE_CHECKOUT_STORAGE_KEY, serialized);
  } catch {
    // Ignore localStorage restrictions
  }
  saveLastReportId(record.scanId);
}

export function readPendingCheckout(
  scanId?: string
): PendingCheckoutRecord | null {
  if (typeof window === "undefined") return null;

  const parseValid = (
    raw: string | null,
    expectedScanId?: string
  ): PendingCheckoutRecord | null => {
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as Partial<PendingCheckoutRecord>;
      const resolvedScanId =
        typeof parsed.scanId === "string"
          ? parsed.scanId.trim()
          : expectedScanId ?? "";
      if (
        !resolvedScanId ||
        (expectedScanId && resolvedScanId !== expectedScanId) ||
        typeof parsed.contractId !== "string" ||
        !parsed.contractId.trim() ||
        typeof parsed.createdAt !== "number" ||
        Date.now() - parsed.createdAt > PENDING_CHECKOUT_MAX_AGE_MS
      ) {
        return null;
      }
      const targetTier: PaidReportTier =
        parsed.targetTier === "full_dossier" ? "full_dossier" : "deep_archive";
      const currency: LavaCurrency =
        parsed.currency === "RUB" || parsed.currency === "USD"
          ? parsed.currency
          : "EUR";
      return {
        scanId: resolvedScanId,
        contractId: parsed.contractId.trim(),
        targetTier,
        amountEur: typeof parsed.amountEur === "number" ? parsed.amountEur : 0,
        currency,
        createdAt: parsed.createdAt,
      };
    } catch {
      return null;
    }
  };

  if (scanId) {
    try {
      const fromSession = parseValid(
        window.sessionStorage.getItem(
          `${PENDING_CONTRACT_STORAGE_PREFIX}${scanId}`
        ),
        scanId
      );
      if (fromSession) return fromSession;
    } catch {
      // Ignore
    }
  }

  try {
    return parseValid(
      window.localStorage.getItem(ACTIVE_CHECKOUT_STORAGE_KEY),
      scanId
    );
  } catch {
    return null;
  }
}

export function clearPendingCheckout(scanId?: string): void {
  if (typeof window === "undefined") return;
  if (scanId) {
    try {
      window.sessionStorage.removeItem(
        `${PENDING_CONTRACT_STORAGE_PREFIX}${scanId}`
      );
    } catch {
      // Ignore
    }
  }
  try {
    const raw = window.localStorage.getItem(ACTIVE_CHECKOUT_STORAGE_KEY);
    if (!raw) return;
    if (!scanId) {
      window.localStorage.removeItem(ACTIVE_CHECKOUT_STORAGE_KEY);
      return;
    }
    const parsed = JSON.parse(raw) as { scanId?: string };
    if (!parsed.scanId || parsed.scanId === scanId) {
      window.localStorage.removeItem(ACTIVE_CHECKOUT_STORAGE_KEY);
    }
  } catch {
    // Ignore
  }
}

export interface StartCheckoutParams {
  scanId: string;
  targetTier: PaidReportTier;
  email: string;
  currency: LavaCurrency;
  paymentMethod?: LavaPaymentMethod;
  locale: Locale;
  userContext?: UserResearchContextInput;
}

export interface StartCheckoutOutcome {
  redirected: boolean;
  alreadyUnlocked?: boolean;
  error?: string;
}

export async function startLavaCheckout(
  params: StartCheckoutParams
): Promise<StartCheckoutOutcome> {
  const res = await fetch("/api/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      scanId: params.scanId,
      targetTier: params.targetTier,
      email: params.email,
      currency: params.currency,
      paymentMethod: params.paymentMethod,
      locale: params.locale,
      userNotes: params.userContext?.notes,
      attachments: params.userContext?.attachments,
    }),
  });

  const data = (await res.json().catch(() => ({}))) as {
    paymentUrl?: string;
    contractId?: string;
    alreadyUnlocked?: boolean;
    reportUrl?: string;
    amountEur?: number;
    error?: string;
  };

  if (!res.ok) {
    return {
      redirected: false,
      error: data.error || `Checkout error (HTTP ${res.status})`,
    };
  }

  if (data.alreadyUnlocked) {
    return { redirected: false, alreadyUnlocked: true };
  }

  if (!data.paymentUrl || !data.contractId) {
    return {
      redirected: false,
      error: "Payment provider did not return a checkout URL.",
    };
  }

  savePendingCheckout({
    scanId: params.scanId,
    contractId: data.contractId,
    targetTier: params.targetTier,
    amountEur: data.amountEur ?? 0,
    currency: params.currency,
    createdAt: Date.now(),
  });

  trackEvent("checkout_redirected", {
    locale: params.locale,
    scanId: params.scanId,
    targetTier: params.targetTier,
    currency: params.currency,
    paymentMethod: params.paymentMethod ?? "DEFAULT",
    amountEur: data.amountEur,
    hasNotes: Boolean(params.userContext?.notes?.trim()),
    filesCount: params.userContext?.attachments?.length ?? 0,
  });

  window.location.assign(data.paymentUrl);
  return { redirected: true };
}
