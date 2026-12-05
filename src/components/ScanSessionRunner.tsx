"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  LockOpen,
  Sparkles,
  Zap,
} from "lucide-react";
import { useLocale } from "@/components/LocaleProvider";
import { RootsResultsView } from "@/components/RootsResultsView";
import { ScanLimitDialog } from "@/components/ScanLimitDialog";
import { SimulatedSearchView } from "@/components/SimulatedSearchView";
import { UnlockDialog } from "@/components/UnlockDialog";
import { trackEvent } from "@/lib/analytics/track";
import { createDemoReportBundle } from "@/lib/demo/createDemoReport";
import { TREE_TRANSLATIONS } from "@/lib/i18n/treeTranslations";
import type {
  LavaCurrency,
  LavaPaymentMethod,
} from "@/lib/payments/lavaClient";
import {
  clearPendingCheckout,
  clearPendingScanPassCheckout,
  consumePendingAutoScanAfterPass,
  readLastReportId,
  readPendingCheckout,
  readPendingScanPassCheckout,
  saveLastReportId,
  startLavaCheckout,
  startScanPassCheckout,
} from "@/lib/payments/startCheckout";
import { ROUTES } from "@/lib/routes";
import {
  hasPersonAnyName,
  type DeepArchiveAddon,
  type DeepResearchJobState,
  type FamilyTreeState,
  type FullDossierAddon,
  type GenealogyFocus,
  type OnboardingEntryMode,
  type PaidReportTier,
  type ReportTier,
  type TreeResearchStatusResponse,
  type TreeScanApiResponse,
  type TreeScanFullReport,
  type UserIntent,
  type UserResearchContextInput,
} from "@/lib/tree/treeTypes";

export interface QuotaLimitInfo {
  code: string;
  message: string;
  limit?: number;
  retryAfterSec?: number;
  lastScanId?: string;
  isPaidPass?: boolean;
  scanPassOffer?: {
    priceEur: number;
    dailyLimit: number;
    durationDays: number;
  };
}

export interface ScanPassStatusInfo {
  active: boolean;
  dailyLimit: number;
  remainingDaily: number;
  expiresAt?: number;
}

export interface ScanInputControls {
  startScan: (
    payload: FamilyTreeState,
    overrideEntryMode?: OnboardingEntryMode
  ) => void;
  loadDemo: () => void;
  searchError: string | null;
  scanPassBanner: "verifying" | "confirmed" | "failed" | "cancelled" | null;
  scanPassStatus: ScanPassStatusInfo | null;
  quotaLimitInfo: QuotaLimitInfo | null;
  openScanPassDialog: () => void;
}

interface ScanSessionRunnerProps {
  intent: UserIntent;
  entryMode: OnboardingEntryMode;
  returnRoute: string;
  genealogyFocus?: GenealogyFocus[];
  /** Optional tree snapshot passed ONLY in genealogy mode for GEDCOM export */
  treeForExport?: FamilyTreeState;
  initialDemo?: boolean;
  /** Optional callback to switch to another edit route (e.g. expand single -> multiple) */
  onExpandToMultiple?: () => void;
  onResetInput: () => void;
  renderInput: (controls: ScanInputControls) => ReactNode;
}

type RunnerPhase = "input" | "searching" | "results";

const IDLE_JOB: DeepResearchJobState = {
  status: "idle",
  targetTier: null,
  progress: 0,
  stageLabel: "",
};

const LAST_PAYLOAD_STORAGE_KEY = "roots_radar_last_scan_payload_v1";

export function ScanSessionRunner({
  intent,
  entryMode,
  returnRoute,
  genealogyFocus,
  treeForExport,
  initialDemo = false,
  onExpandToMultiple,
  onResetInput,
  renderInput,
}: ScanSessionRunnerProps) {
  const router = useRouter();
  const { locale } = useLocale();
  const t = TREE_TRANSLATIONS[locale];

  const [phase, setPhase] = useState<RunnerPhase>("input");
  const [activePayload, setActivePayload] = useState<FamilyTreeState>({});
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [quotaLimitInfo, setQuotaLimitInfo] = useState<QuotaLimitInfo | null>(
    null
  );
  const [showScanLimitDialog, setShowScanLimitDialog] = useState(false);
  const [isBuyingScanPass, setIsBuyingScanPass] = useState(false);
  const [scanPassCheckoutError, setScanPassCheckoutError] = useState<
    string | null
  >(null);
  const [scanPassStatus, setScanPassStatus] =
    useState<ScanPassStatusInfo | null>(null);
  const [scanPassBanner, setScanPassBanner] = useState<
    "verifying" | "confirmed" | "failed" | "cancelled" | null
  >(null);
  const [scanData, setScanData] = useState<TreeScanApiResponse | null>(null);
  const [tier, setTier] = useState<ReportTier>("locked");
  const [fullReport, setFullReport] = useState<TreeScanFullReport | null>(null);
  const [deepJob, setDeepJob] = useState<DeepResearchJobState>(IDLE_JOB);
  const [deepArchiveAddon, setDeepArchiveAddon] =
    useState<DeepArchiveAddon | null>(null);
  const [fullDossierAddon, setFullDossierAddon] =
    useState<FullDossierAddon | null>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [showUnlockDialog, setShowUnlockDialog] = useState(false);
  const [preferredTier, setPreferredTier] =
    useState<PaidReportTier>("deep_archive");
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const localeRef = useRef(locale);
  const runLiveScanRef = useRef<
    ((payload: FamilyTreeState, overrideMode?: OnboardingEntryMode) => Promise<void>) | null
  >(null);

  useEffect(() => {
    localeRef.current = locale;
  }, [locale]);

  const loadDemo = useCallback(() => {
    const bundle = createDemoReportBundle(locale);
    const demoTeaser = {
      ...bundle.scanData.teaser,
      intent,
      entryMode,
    };
    const demoFullReport = {
      ...bundle.fullReport,
      intent,
      entryMode,
    };
    setActivePayload(bundle.tree);
    setIsDemoMode(true);
    setScanData({
      ...bundle.scanData,
      teaser: demoTeaser,
      fullReport: demoFullReport,
    });
    setTier(bundle.scanData.tier);
    setUnlocked(bundle.scanData.unlocked);
    setFullReport(demoFullReport);
    setDeepJob(bundle.completedDeepJob);
    setDeepArchiveAddon(bundle.deepArchiveAddon);
    setFullDossierAddon(bundle.fullDossierAddon);
    setSearchError(null);
    setQuotaLimitInfo(null);
    setPhase("results");
    trackEvent("demo_report_clicked", { locale, intent, source: "runner" });
  }, [locale, intent, entryMode]);

  useEffect(() => {
    if (!initialDemo) return;
    let cancelled = false;
    const raf = window.requestAnimationFrame(() => {
      if (!cancelled) loadDemo();
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
    };
  }, [initialDemo, loadDemo]);

  const runLiveScan = useCallback(
    async (
      targetPayload: FamilyTreeState,
      overrideEntryMode?: OnboardingEntryMode
    ) => {
      const resolvedEntryMode = overrideEntryMode ?? entryMode;
      const filledPeople = Object.values(targetPayload).filter(hasPersonAnyName);
      if (filledPeople.length === 0) return;

      const maxGen = filledPeople.reduce((m, p) => Math.max(m, p.generation), 0);
      const startedAt = Date.now();

      try {
        window.localStorage.setItem(
          LAST_PAYLOAD_STORAGE_KEY,
          JSON.stringify(targetPayload)
        );
      } catch {
        // Ignore storage failures
      }

      setActivePayload(targetPayload);
      trackEvent("scan_started", {
        locale,
        intent,
        entryMode: resolvedEntryMode,
        peopleCount: filledPeople.length,
        generations: maxGen + 1,
      });

      setIsDemoMode(false);
      setSearchError(null);
      setQuotaLimitInfo(null);
      setScanData(null);
      setTier("locked");
      setFullReport(null);
      setDeepJob(IDLE_JOB);
      setDeepArchiveAddon(null);
      setFullDossierAddon(null);
      setUnlocked(false);
      setShowUnlockDialog(false);
      window.scrollTo({ top: 0, behavior: "instant" });
      setIsSearching(true);
      setPhase("searching");

      try {
        const res = await fetch("/api/tree-scan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tree: targetPayload,
            locale,
            intent,
            entryMode: resolvedEntryMode,
            genealogyFocus,
          }),
        });

        if (!res.ok) {
          if (res.status === 429) {
            const errBody = (await res.json().catch(() => ({}))) as {
              error?: string;
              code?: string;
              limit?: number;
              retryAfterSec?: number;
              lastScanId?: string;
              isPaidPass?: boolean;
              scanPassOffer?: {
                priceEur: number;
                dailyLimit: number;
                durationDays: number;
              };
            };
            const fallbackScanId =
              errBody.lastScanId || readLastReportId() || undefined;
            const limitCode = errBody.code ?? "DAILY_FREE_LIMIT_REACHED";
            const isPaidPass = Boolean(errBody.isPaidPass);
            trackEvent("scan_rate_limited", {
              locale,
              code: limitCode,
              isPaidPass,
            });
            setIsSearching(false);
            setQuotaLimitInfo({
              code: limitCode,
              message: errBody.error || t.tree.errorBanner,
              limit: errBody.limit,
              retryAfterSec: errBody.retryAfterSec,
              lastScanId: fallbackScanId,
              isPaidPass,
              scanPassOffer: errBody.scanPassOffer,
            });
            setPhase("input");
            if (!isPaidPass && limitCode !== "GLOBAL_DAILY_CAP_REACHED") {
              setScanPassCheckoutError(null);
              setShowScanLimitDialog(true);
            }
            return;
          }
          throw new Error(`HTTP ${res.status}`);
        }

        const data = (await res.json()) as TreeScanApiResponse;
        setScanData(data);
        setTier(data.tier);
        setUnlocked(data.unlocked);
        setFullReport(data.fullReport ?? null);
        setDeepJob(data.deepJob ?? IDLE_JOB);
        setDeepArchiveAddon(data.deepArchiveAddon ?? null);
        setFullDossierAddon(data.fullDossierAddon ?? null);
        setIsSearching(false);
        setScanPassStatus((prev) =>
          prev
            ? {
                ...prev,
                remainingDaily: Math.max(0, prev.remainingDaily - 1),
              }
            : prev
        );
        saveLastReportId(data.scanId);
        trackEvent("scan_completed", {
          locale,
          intent,
          scanId: data.scanId,
          durationMs: Date.now() - startedAt,
          totalLeads: data.teaser.totalLeads,
          matchedCountriesCount: data.teaser.matchedCountries.length,
        });
        setPhase("results");
      } catch (err) {
        console.error("Live scan failed:", err);
        setIsSearching(false);
        setSearchError(t.tree.errorBanner);
        setPhase("input");
      }
    },
    [entryMode, genealogyFocus, intent, locale, t.tree.errorBanner]
  );

  useEffect(() => {
    runLiveScanRef.current = runLiveScan;
  }, [runLiveScan]);

  const activeSurnames = useMemo(() => {
    return Array.from(
      new Set(
        Object.values(activePayload)
          .map((p) => p.lastName.trim())
          .filter(Boolean)
      )
    ).slice(0, 6);
  }, [activePayload]);

  // Poll background Deep Research job while queued or running
  const shouldPollDeepJob =
    Boolean(scanData?.scanId) &&
    !isDemoMode &&
    (deepJob.status === "queued" || deepJob.status === "running");

  useEffect(() => {
    if (!shouldPollDeepJob || !scanData?.scanId) return;
    let cancelled = false;

    const intervalId = window.setInterval(async () => {
      try {
        const res = await fetch(
          `/api/tree-research-status?scanId=${encodeURIComponent(
            scanData.scanId
          )}`,
          { cache: "no-store" }
        );
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as TreeResearchStatusResponse;
        if (cancelled) return;
        setTier(data.tier);
        setDeepJob(data.deepJob);
        if (data.deepArchiveAddon) setDeepArchiveAddon(data.deepArchiveAddon);
        if (data.fullDossierAddon) setFullDossierAddon(data.fullDossierAddon);
      } catch {
        // Keep polling on transient errors
      }
    }, 2500);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [shouldPollDeepJob, scanData?.scanId]);

  // Recover pending Lava.top checkout on browser Back
  useEffect(() => {
    let checking = false;
    const checkPendingPayment = async () => {
      if (checking) return;
      const pending = readPendingCheckout(scanData?.scanId);
      if (!pending) return;
      checking = true;
      try {
        const res = await fetch("/api/checkout/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            scanId: pending.scanId,
            contractId: pending.contractId,
            expectedTier: pending.targetTier,
          }),
        });
        if (!res.ok) return;
        const data = (await res.json()) as { paid?: boolean; tier?: ReportTier };
        if (data.paid) {
          clearPendingCheckout(pending.scanId);
          setShowUnlockDialog(false);
          setIsUnlocking(false);
          router.push(ROUTES.report(pending.scanId));
        }
      } catch {
        // Ignore transient failures
      } finally {
        checking = false;
      }
    };

    const onVis = () => {
      if (document.visibilityState === "visible") void checkPendingPayment();
    };
    void checkPendingPayment();
    window.addEventListener("pageshow", checkPendingPayment);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("pageshow", checkPendingPayment);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [scanData?.scanId, router]);

  // Hydrate Scan Pass status & verify returning Scan Pass checkout
  useEffect(() => {
    let cancelled = false;
    let verifying = false;

    const loadPassStatus = async () => {
      try {
        const res = await fetch("/api/checkout/scan-pass", {
          cache: "no-store",
        });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as {
          active?: boolean;
          dailyLimit?: number;
          remainingDaily?: number;
          expiresAt?: number;
        };
        if (cancelled) return;
        if (data.active) {
          setScanPassStatus({
            active: true,
            dailyLimit: data.dailyLimit ?? 20,
            remainingDaily: data.remainingDaily ?? 20,
            expiresAt: data.expiresAt,
          });
        }
      } catch {
        // Ignore
      }
    };

    const verifyScanPass = async (isExplicitPaidReturn: boolean) => {
      if (verifying || cancelled) return;
      const pending = readPendingScanPassCheckout();
      if (!isExplicitPaidReturn && !pending) return;

      verifying = true;
      if (isExplicitPaidReturn) setScanPassBanner("verifying");
      const maxAttempts = isExplicitPaidReturn ? 8 : 3;

      try {
        for (
          let attempt = 0;
          attempt < maxAttempts && !cancelled;
          attempt += 1
        ) {
          try {
            const res = await fetch("/api/checkout/scan-pass/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ contractId: pending?.contractId ?? "" }),
            });
            if (res.ok) {
              const data = (await res.json()) as {
                paid?: boolean;
                status?: string;
                dailyLimit?: number;
                remainingDaily?: number;
                expiresAt?: number;
              };
              if (data.status === "failed" && !cancelled) {
                clearPendingScanPassCheckout();
                setScanPassBanner("failed");
                return;
              }
              if (data.paid && !cancelled) {
                clearPendingScanPassCheckout();
                setShowScanLimitDialog(false);
                setQuotaLimitInfo(null);
                setIsBuyingScanPass(false);
                setScanPassBanner("confirmed");
                setScanPassStatus({
                  active: true,
                  dailyLimit: data.dailyLimit ?? 20,
                  remainingDaily: data.remainingDaily ?? 20,
                  expiresAt: data.expiresAt,
                });
                if (isExplicitPaidReturn) {
                  window.history.replaceState(null, "", returnRoute);
                }
                if (consumePendingAutoScanAfterPass()) {
                  try {
                    const savedRaw = window.localStorage.getItem(
                      LAST_PAYLOAD_STORAGE_KEY
                    );
                    if (savedRaw) {
                      const saved = JSON.parse(savedRaw) as FamilyTreeState;
                      if (
                        saved &&
                        Object.values(saved).some(hasPersonAnyName)
                      ) {
                        void runLiveScanRef.current?.(saved);
                      }
                    }
                  } catch {
                    // Ignore
                  }
                }
                return;
              }
            }
          } catch {
            // Brief retry
          }
          if (attempt + 1 < maxAttempts) {
            await new Promise((resolve) => window.setTimeout(resolve, 2500));
          }
        }
      } finally {
        verifying = false;
      }
    };

    void (async () => {
      const params = new URLSearchParams(window.location.search);
      const passPaidParam = params.get("pass_paid") === "1";
      const passErrorParam = params.get("pass_error") === "1";
      const passCancelledParam = params.get("pass_cancelled") === "1";
      if (passErrorParam) {
        setScanPassBanner("failed");
        window.history.replaceState(null, "", returnRoute);
      } else if (passCancelledParam) {
        setScanPassBanner("cancelled");
        window.history.replaceState(null, "", returnRoute);
      }
      await Promise.all([loadPassStatus(), verifyScanPass(passPaidParam)]);
    })();

    const onReturn = () => {
      if (document.visibilityState === "hidden") return;
      void verifyScanPass(false);
    };
    window.addEventListener("pageshow", onReturn);
    document.addEventListener("visibilitychange", onReturn);
    return () => {
      cancelled = true;
      window.removeEventListener("pageshow", onReturn);
      document.removeEventListener("visibilitychange", onReturn);
    };
  }, [returnRoute]);

  const handleOpenUnlock = (pref?: PaidReportTier) => {
    if (pref) setPreferredTier(pref);
    else if (tier === "locked" || tier === "basic")
      setPreferredTier("deep_archive");
    else setPreferredTier("full_dossier");
    setCheckoutError(null);
    setShowUnlockDialog(true);
  };

  const handleConfirmUnlock = async (
    targetTier: PaidReportTier,
    email: string,
    currency: LavaCurrency,
    paymentMethod: LavaPaymentMethod | undefined,
    userContext?: UserResearchContextInput
  ) => {
    if (!scanData) return;
    if (isDemoMode) {
      setIsDemoMode(false);
      setPhase("input");
      setShowUnlockDialog(false);
      return;
    }
    setIsUnlocking(true);
    setCheckoutError(null);
    try {
      const outcome = await startLavaCheckout({
        scanId: scanData.scanId,
        targetTier,
        email,
        currency,
        paymentMethod,
        locale,
        userContext,
      });
      if (outcome.alreadyUnlocked) {
        setShowUnlockDialog(false);
        setIsUnlocking(false);
        return;
      }
      if (!outcome.redirected) {
        setCheckoutError(outcome.error || t.tree.errorBanner);
        setIsUnlocking(false);
      }
    } catch {
      setCheckoutError(t.tree.errorBanner);
      setIsUnlocking(false);
    }
  };

  const handleConfirmScanPass = async (
    email: string,
    currency: LavaCurrency,
    paymentMethod: LavaPaymentMethod | undefined
  ) => {
    setIsBuyingScanPass(true);
    setScanPassCheckoutError(null);
    try {
      const outcome = await startScanPassCheckout({
        email,
        currency,
        paymentMethod,
        locale,
      });
      if (outcome.alreadyUnlocked) {
        setShowScanLimitDialog(false);
        setQuotaLimitInfo(null);
        setIsBuyingScanPass(false);
        return;
      }
      if (!outcome.redirected) {
        setScanPassCheckoutError(outcome.error || t.tree.errorBanner);
        setIsBuyingScanPass(false);
      }
    } catch {
      setScanPassCheckoutError(t.tree.errorBanner);
      setIsBuyingScanPass(false);
    }
  };

  const handleRetryDeepResearch = async () => {
    if (!scanData || isDemoMode || tier === "locked" || tier === "basic") return;
    try {
      const res = await fetch("/api/tree-research-retry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scanId: scanData.scanId }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        tier: ReportTier;
        deepJob: DeepResearchJobState;
      };
      setTier(data.tier);
      setDeepJob(data.deepJob);
    } catch {
      // Ignore
    }
  };

  const handleEditBack = () => {
    if (isDemoMode && onExpandToMultiple) {
      onExpandToMultiple();
      return;
    }
    setIsDemoMode(false);
    setPhase("input");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleReset = () => {
    setIsDemoMode(false);
    setScanData(null);
    setFullReport(null);
    setDeepJob(IDLE_JOB);
    setDeepArchiveAddon(null);
    setFullDossierAddon(null);
    setTier("locked");
    setUnlocked(false);
    setPhase("input");
    onResetInput();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const formatRetryHint = (retryAfterSec?: number) => {
    if (!retryAfterSec || retryAfterSec <= 0) return null;
    if (retryAfterSec < 3600) {
      const mins = Math.max(1, Math.ceil(retryAfterSec / 60));
      return locale === "ru"
        ? `Через ~${mins} мин.`
        : locale === "uk"
          ? `Через ~${mins} хв.`
          : `In ~${mins} min`;
    }
    const hrs = Math.max(1, Math.ceil(retryAfterSec / 3600));
    return locale === "ru"
      ? `Через ~${hrs} ч.`
      : locale === "uk"
        ? `Через ~${hrs} год.`
        : `In ~${hrs}h`;
  };

  return (
    <div className="space-y-6">
      {phase === "input" && (
        <>
          {scanPassBanner && (
            <div
              className={`mx-auto flex max-w-3xl items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-medium sm:text-sm ${
                scanPassBanner === "confirmed"
                  ? "border-[#2A6F4E]/35 bg-[#EEF7F2] text-[#1E4F38]"
                  : scanPassBanner === "verifying"
                    ? "border-[#B8873B]/40 bg-[#FDF8EE] text-[#8A6120]"
                    : "border-stone-300 bg-white text-slate-700"
              }`}
            >
              {scanPassBanner === "verifying" && (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
              )}
              {scanPassBanner === "confirmed" && (
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>
                {scanPassBanner === "verifying"
                  ? locale === "ru"
                    ? "Проверяем подтверждение оплаты расширенного лимита..."
                    : "Confirming your Scan Pass payment..."
                  : scanPassBanner === "confirmed"
                    ? locale === "ru"
                      ? "Расширенный лимит активирован! Доступно до 20 проверок в день на 7 дней."
                      : "Scan Pass active! Up to 20 scans/day unlocked for 7 days."
                    : locale === "ru"
                      ? "Оплата не завершена. Вы можете попробовать снова в любой момент."
                      : "Payment was not completed. You can retry anytime."}
              </span>
            </div>
          )}

          {scanPassStatus?.active && !scanPassBanner && (
            <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#2A6F4E]/30 bg-[#EEF7F2] px-4 py-2.5 text-xs text-[#1E4F38]">
              <div className="inline-flex items-center gap-2 font-semibold">
                <Zap className="h-4 w-4 shrink-0 text-[#2A6F4E]" aria-hidden="true" />
                <span>
                  {locale === "ru"
                    ? `Расширенный лимит активен: осталось ${scanPassStatus.remainingDaily} из ${scanPassStatus.dailyLimit} проверок сегодня`
                    : `Scan Pass active: ${scanPassStatus.remainingDaily} of ${scanPassStatus.dailyLimit} scans left today`}
                </span>
              </div>
            </div>
          )}

          {quotaLimitInfo && (
            <div className="mx-auto max-w-3xl space-y-3 rounded-2xl border border-[#B8873B]/45 bg-[#FDF8EE] px-4 py-4 text-xs text-[#5E4115] shadow-2xs sm:px-5 sm:text-sm">
              <div className="flex items-start gap-2.5">
                <Clock
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#B8873B]"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="font-bold text-[#172B4D]">
                    {quotaLimitInfo.message}
                  </p>
                  {formatRetryHint(quotaLimitInfo.retryAfterSec) && (
                    <p className="text-xs text-[#7A541C]">
                      {locale === "ru"
                        ? `Бесплатный лимит обновится: ${formatRetryHint(quotaLimitInfo.retryAfterSec)}`
                        : `Free quota resets: ${formatRetryHint(quotaLimitInfo.retryAfterSec)}`}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {!quotaLimitInfo.isPaidPass &&
                  quotaLimitInfo.code !== "GLOBAL_DAILY_CAP_REACHED" && (
                    <button
                      type="button"
                      onClick={() => {
                        setScanPassCheckoutError(null);
                        setShowScanLimitDialog(true);
                      }}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#172B4D] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1E3A68]"
                    >
                      <LockOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {locale === "ru"
                          ? `Снять лимит на ${quotaLimitInfo.scanPassOffer?.durationDays ?? 7} дней — €${quotaLimitInfo.scanPassOffer?.priceEur ?? 5}`
                          : `Unlock ${quotaLimitInfo.scanPassOffer?.durationDays ?? 7}-Day Scan Pass — €${quotaLimitInfo.scanPassOffer?.priceEur ?? 5}`}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                {quotaLimitInfo.lastScanId && (
                  <Link
                    href={ROUTES.report(quotaLimitInfo.lastScanId)}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#172B4D]/25 bg-white px-4 py-2 text-xs font-bold text-[#172B4D] transition hover:border-[#172B4D]"
                  >
                    <span>
                      {locale === "ru"
                        ? "Открыть прошлый отчёт"
                        : "Open previous report"}
                    </span>
                  </Link>
                )}
              </div>
            </div>
          )}

          {searchError && (
            <div
              role="alert"
              className="mx-auto max-w-3xl rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-center text-xs font-medium text-rose-800 sm:text-sm"
            >
              {searchError}
            </div>
          )}

          {renderInput({
            startScan: (payload, overrideMode) =>
              void runLiveScan(payload, overrideMode),
            loadDemo,
            searchError,
            scanPassBanner,
            scanPassStatus,
            quotaLimitInfo,
            openScanPassDialog: () => {
              setScanPassCheckoutError(null);
              setShowScanLimitDialog(true);
            },
          })}
        </>
      )}

      {phase === "searching" && (
        <SimulatedSearchView
          locale={locale}
          surnames={activeSurnames}
          isLoading={isSearching}
        />
      )}

      {phase === "results" && scanData && (
        <div className="space-y-4">
          {isDemoMode && (
            <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border-2 border-[#B8873B]/45 bg-[#FDF8EE] px-4 py-3.5 shadow-sm sm:flex-row sm:items-center sm:px-5 print:hidden">
              <div className="flex items-start gap-2.5 text-xs text-[#5E4115] sm:items-center sm:text-sm">
                <Sparkles
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#B8873B] sm:mt-0"
                  aria-hidden="true"
                />
                <span>
                  {locale === "ru"
                    ? "Это демонстрационный пример отчёта. Введите данные своих предков, чтобы получить реальный бесплатный отчёт."
                    : locale === "uk"
                      ? "Це демонстраційний приклад звіту. Введіть дані своїх предків, щоб отримати реальний безкоштовний звіт."
                      : "This is a sample demo report. Enter your own ancestors to generate a real free report."}
                </span>
              </div>
              <button
                type="button"
                onClick={handleEditBack}
                className="inline-flex min-h-10 w-full shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#172B4D] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1E3A68] sm:w-auto"
              >
                <span>
                  {locale === "ru"
                    ? "Проверить своих предков"
                    : locale === "uk"
                      ? "Перевірити своїх предків"
                      : "Check my own ancestors"}
                </span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          <RootsResultsView
            locale={locale}
            scanId={scanData.scanId}
            tier={tier}
            teaser={scanData.teaser}
            fullReport={fullReport}
            deepJob={deepJob}
            deepArchiveAddon={deepArchiveAddon}
            fullDossierAddon={fullDossierAddon}
            unlocked={unlocked}
            isUnlocking={isUnlocking}
            checkoutError={checkoutError}
            tree={intent === "genealogy" ? treeForExport ?? activePayload : undefined}
            onOpenUnlock={handleOpenUnlock}
            onConfirmUnlock={handleConfirmUnlock}
            onRetryDeepResearch={handleRetryDeepResearch}
            onEditTree={
              intent === "citizenship" &&
              entryMode === "quick" &&
              onExpandToMultiple
                ? onExpandToMultiple
                : handleEditBack
            }
            onResetTree={handleReset}
          />
        </div>
      )}

      {scanData && (
        <UnlockDialog
          key={`${tier}-${preferredTier}-${showUnlockDialog ? "open" : "closed"}`}
          open={showUnlockDialog}
          locale={locale}
          isUnlocking={isUnlocking}
          checkoutError={checkoutError}
          currentTier={tier}
          initialSelectedTier={preferredTier}
          matchedCountries={scanData.teaser.matchedCountries}
          onClose={() => {
            setIsUnlocking(false);
            setCheckoutError(null);
            setShowUnlockDialog(false);
          }}
          onConfirmUnlock={handleConfirmUnlock}
        />
      )}

      <ScanLimitDialog
        open={showScanLimitDialog}
        locale={locale}
        isSubmitting={isBuyingScanPass}
        checkoutError={scanPassCheckoutError}
        passPriceEur={quotaLimitInfo?.scanPassOffer?.priceEur ?? 5}
        passDailyLimit={quotaLimitInfo?.scanPassOffer?.dailyLimit ?? 20}
        passDurationDays={quotaLimitInfo?.scanPassOffer?.durationDays ?? 7}
        lastScanId={quotaLimitInfo?.lastScanId}
        onClose={() => {
          setIsBuyingScanPass(false);
          setScanPassCheckoutError(null);
          setShowScanLimitDialog(false);
        }}
        onConfirmPurchase={handleConfirmScanPass}
      />
    </div>
  );
}
