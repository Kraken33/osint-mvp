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

  try {
    window.sessionStorage.setItem(
      `${PENDING_CONTRACT_STORAGE_PREFIX}${params.scanId}`,
      JSON.stringify({
        contractId: data.contractId,
        targetTier: params.targetTier,
        amountEur: data.amountEur ?? 0,
        currency: params.currency,
        createdAt: Date.now(),
      })
    );
  } catch {
    // Ignore sessionStorage restrictions; webhook still fulfills automatically
  }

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
