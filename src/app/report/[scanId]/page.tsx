"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, Loader2, SearchX } from "lucide-react";
import { Header } from "@/components/Header";
import { useLocale } from "@/components/LocaleProvider";
import { RootsResultsView } from "@/components/RootsResultsView";
import { SiteFooter } from "@/components/SiteFooter";
import { UnlockDialog } from "@/components/UnlockDialog";
import { trackEvent } from "@/lib/analytics/track";
import { TREE_TRANSLATIONS } from "@/lib/i18n/treeTranslations";
import type {
  LavaCurrency,
  LavaPaymentMethod,
} from "@/lib/payments/lavaClient";
import {
  clearPendingCheckout,
  readPendingCheckout,
  saveLastReportId,
  startLavaCheckout,
} from "@/lib/payments/startCheckout";
import { ROUTES, type ProductArea } from "@/lib/routes";
import type {
  DeepArchiveAddon,
  DeepResearchJobState,
  FullDossierAddon,
  PaidReportTier,
  ReportTier,
  TreeResearchStatusResponse,
  TreeScanApiResponse,
  TreeScanFullReport,
  UserResearchContextInput,
} from "@/lib/tree/treeTypes";

const IDLE_JOB: DeepResearchJobState = {
  status: "idle",
  targetTier: null,
  progress: 0,
  stageLabel: "",
};

function SavedReportContent() {
  const router = useRouter();
  const params = useParams<{ scanId: string }>();
  const searchParams = useSearchParams();
  const scanId = typeof params?.scanId === "string" ? params.scanId : "";
  const paidParam = searchParams.get("paid") === "1";
  const expectedTierParam = searchParams.get("tier") || undefined;
  const paymentFailedParam = searchParams.get("payment_error") === "1";
  const paymentCancelledParam = searchParams.get("payment_cancelled") === "1";
  const { locale } = useLocale();
  const t = TREE_TRANSLATIONS[locale];

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [scanData, setScanData] = useState<TreeScanApiResponse | null>(null);
  const [tier, setTier] = useState<ReportTier>("locked");
  const [fullReport, setFullReport] = useState<TreeScanFullReport | null>(null);
  const [deepJob, setDeepJob] = useState<DeepResearchJobState>(IDLE_JOB);
  const [deepArchiveAddon, setDeepArchiveAddon] =
    useState<DeepArchiveAddon | null>(null);
  const [fullDossierAddon, setFullDossierAddon] =
    useState<FullDossierAddon | null>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [showUnlockDialog, setShowUnlockDialog] = useState(false);
  const [preferredTier, setPreferredTier] =
    useState<PaidReportTier>("deep_archive");
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [paymentBanner, setPaymentBanner] = useState<
    "verifying" | "confirmed" | "failed" | "cancelled" | null
  >(() => {
    if (paidParam) return "verifying";
    if (paymentFailedParam) return "failed";
    if (paymentCancelledParam) return "cancelled";
    return null;
  });

  useEffect(() => {
    if (!scanId) return;
    let cancelled = false;

    const load = async () => {
      try {
        const res = await fetch(
          `/api/tree-scan/${encodeURIComponent(scanId)}`,
          { cache: "no-store" }
        );
        if (!res.ok) {
          if (!cancelled) {
            setNotFound(true);
            setLoading(false);
          }
          return;
        }
        const data = (await res.json()) as TreeScanApiResponse;
        if (cancelled) return;
        saveLastReportId(data.scanId);
        setScanData(data);
        setTier(data.tier);
        setUnlocked(data.unlocked);
        setFullReport(data.fullReport ?? null);
        setDeepJob(data.deepJob ?? IDLE_JOB);
        setDeepArchiveAddon(data.deepArchiveAddon ?? null);
        setFullDossierAddon(data.fullDossierAddon ?? null);
        setLoading(false);
        trackEvent("saved_report_viewed", {
          scanId: data.scanId,
          tier: data.tier,
        });
      } catch {
        if (!cancelled) {
          setNotFound(true);
          setLoading(false);
        }
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [scanId]);

  // Actively verify payment when returning from Lava.top (?paid=1) OR via browser Back (Apple Pay / SBP)
  useEffect(() => {
    if (!scanId) return;
    let cancelled = false;
    let inFlight = false;

    const verifyPayment = async (isExplicitPaidReturn: boolean) => {
      if (inFlight || cancelled) return;
      const pending = readPendingCheckout(scanId);
      if (!isExplicitPaidReturn && !pending) return;

      inFlight = true;
      const contractId = pending?.contractId;
      const storedAmountEur = pending?.amountEur;
      const targetExpectedTier = expectedTierParam ?? pending?.targetTier;
      const maxAttempts = isExplicitPaidReturn ? 8 : 3;

      try {
        for (let attempt = 0; attempt < maxAttempts && !cancelled; attempt += 1) {
          try {
            const res = await fetch("/api/checkout/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                scanId,
                contractId,
                expectedTier: targetExpectedTier,
              }),
            });
            if (res.ok) {
              const data = (await res.json()) as {
                paid?: boolean;
                tier?: ReportTier;
                deepJob?: DeepResearchJobState;
                fullReport?: TreeScanFullReport;
                deepArchiveAddon?: DeepArchiveAddon | null;
                fullDossierAddon?: FullDossierAddon | null;
              };
              if (data.paid && !cancelled) {
                if (data.tier) setTier(data.tier);
                if (data.fullReport) setFullReport(data.fullReport);
                if (data.deepJob) setDeepJob(data.deepJob);
                if (data.deepArchiveAddon) {
                  setDeepArchiveAddon(data.deepArchiveAddon);
                }
                if (data.fullDossierAddon) {
                  setFullDossierAddon(data.fullDossierAddon);
                }
                setUnlocked(true);
                setShowUnlockDialog(false);
                setIsUnlocking(false);
                setPaymentBanner("confirmed");
                clearPendingCheckout(scanId);
                trackEvent("upgrade_confirmed", {
                  locale,
                  scanId,
                  targetTier: data.tier ?? targetExpectedTier,
                  chargedEur: storedAmountEur,
                  provider: isExplicitPaidReturn ? "lava" : "lava_back_recovery",
                });
                if (isExplicitPaidReturn) {
                  window.history.replaceState(
                    null,
                    "",
                    `/report/${encodeURIComponent(scanId)}`
                  );
                }
                return;
              }
            }
          } catch {
            // Retry briefly
          }

          if (attempt + 1 < maxAttempts) {
            await new Promise((resolve) => window.setTimeout(resolve, 2500));
          }
        }
      } finally {
        inFlight = false;
      }
    };

    const onReturn = () => {
      if (document.visibilityState === "hidden") return;
      void verifyPayment(false);
    };

    void verifyPayment(paidParam);
    window.addEventListener("pageshow", onReturn);
    document.addEventListener("visibilitychange", onReturn);
    return () => {
      cancelled = true;
      window.removeEventListener("pageshow", onReturn);
      document.removeEventListener("visibilitychange", onReturn);
    };
  }, [scanId, paidParam, expectedTierParam, locale]);

  const shouldPoll =
    Boolean(scanId) &&
    (deepJob.status === "queued" || deepJob.status === "running");

  useEffect(() => {
    if (!shouldPoll) return;
    let cancelled = false;

    const intervalId = window.setInterval(async () => {
      try {
        const res = await fetch(
          `/api/tree-research-status?scanId=${encodeURIComponent(scanId)}`,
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
        // Keep polling on transient error
      }
    }, 2500);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [shouldPoll, scanId]);

  // Reset checkout spinner when user returns from Lava.top via browser Back (bfcache)
  useEffect(() => {
    if (!isUnlocking) return;
    const resetUnlocking = () => setIsUnlocking(false);
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") resetUnlocking();
    };
    const safetyTimer = window.setTimeout(resetUnlocking, 15_000);
    window.addEventListener("pageshow", resetUnlocking);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.clearTimeout(safetyTimer);
      window.removeEventListener("pageshow", resetUnlocking);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [isUnlocking]);

  const handleOpenUnlock = (pref?: PaidReportTier) => {
    if (pref) {
      setPreferredTier(pref);
    } else if (tier === "locked" || tier === "basic") {
      setPreferredTier("deep_archive");
    } else {
      setPreferredTier("full_dossier");
    }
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
    if (!scanId) return;
    setIsUnlocking(true);
    setCheckoutError(null);
    try {
      const outcome = await startLavaCheckout({
        scanId,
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
    } catch (err) {
      console.error("Failed to start checkout for saved report:", err);
      setCheckoutError(t.tree.errorBanner);
      setIsUnlocking(false);
    }
  };

  const handleRetryDeepResearch = async () => {
    if (!scanId || tier === "locked" || tier === "basic") return;
    try {
      const res = await fetch("/api/tree-research-retry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scanId }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        tier: ReportTier;
        deepJob: DeepResearchJobState;
      };
      setTier(data.tier);
      setDeepJob(data.deepJob);
    } catch (err) {
      console.error("Failed to retry deep research:", err);
    }
  };

  const reportProduct: ProductArea =
    scanData?.teaser.intent === "genealogy"
      ? "genealogy"
      : scanData
        ? "citizenship"
        : "hub";
  const editRoute =
    reportProduct === "genealogy"
      ? ROUTES.genealogy.tree
      : ROUTES.citizenship.check;
  const resetRoute =
    reportProduct === "genealogy"
      ? ROUTES.genealogy.tree
      : ROUTES.citizenship.check;

  return (
    <div className="flex min-h-dvh flex-col">
      <Header locale={locale} product={reportProduct} />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-3 py-5 sm:space-y-8 sm:px-6 sm:py-10">
        {paymentBanner && (
          <div
            className={`mx-auto flex max-w-3xl items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-medium sm:text-sm ${
              paymentBanner === "confirmed"
                ? "border-[#2A6F4E]/30 bg-[#EEF7F2] text-[#1E4F38]"
                : paymentBanner === "verifying"
                  ? "border-[#B8873B]/40 bg-[#FDF8EE] text-[#8A6120]"
                  : "border-stone-300 bg-white text-slate-700"
            }`}
          >
            {paymentBanner === "verifying" && (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
            )}
            {paymentBanner === "confirmed" && (
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>
              {paymentBanner === "verifying"
                ? locale === "ru"
                  ? "Проверяем подтверждение оплаты от Lava.top и запускаем Deep Research..."
                  : locale === "uk"
                    ? "Перевіряємо підтвердження оплати від Lava.top і запускаємо Deep Research..."
                    : "Confirming payment with Lava.top and launching Deep Research..."
                : paymentBanner === "confirmed"
                  ? locale === "ru"
                    ? "Оплата подтверждена! Полный пакет разблокирован — Deep Research уже запущен."
                    : locale === "uk"
                      ? "Оплату підтверджено! Пакет розблоковано — Deep Research вже запущено."
                      : "Payment confirmed! Your package is unlocked and Deep Research is underway."
                  : paymentBanner === "failed"
                    ? locale === "ru"
                      ? "Оплата не прошла. Вы можете попробовать снова или выбрать другую валюту (EUR / RUB)."
                      : locale === "uk"
                        ? "Оплата не пройшла. Спробуйте ще раз або оберіть іншу валюту (EUR / RUB)."
                        : "Payment could not be completed. You can try again or choose another currency."
                    : locale === "ru"
                      ? "Оплата отменена. Бесплатный отчёт по-прежнему доступен ниже."
                      : locale === "uk"
                        ? "Оплату скасовано. Безкоштовний звіт залишається доступним нижче."
                        : "Checkout was cancelled. Your free report remains available below."}
            </span>
          </div>
        )}
        {loading && (
          <div className="mx-auto flex max-w-md flex-col items-center justify-center rounded-2xl border border-stone-200 bg-white p-10 text-center shadow-sm">
            <Loader2
              className="h-7 w-7 animate-spin text-[#172B4D]"
              aria-hidden="true"
            />
            <p className="mt-3 text-sm font-semibold text-[#172B4D]">
              {locale === "ru"
                ? "Загружаем сохранённый отчёт..."
                : locale === "uk"
                  ? "Завантажуємо збережений звіт..."
                  : "Loading saved roots report..."}
            </p>
          </div>
        )}

        {!loading && notFound && (
          <div className="mx-auto max-w-lg rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm">
            <SearchX
              className="mx-auto h-9 w-9 text-slate-400"
              aria-hidden="true"
            />
            <h1 className="mt-3 text-lg font-bold text-[#172B4D]">
              {locale === "ru"
                ? "Отчёт не найден"
                : locale === "uk"
                  ? "Звіт не знайдено"
                  : "Report not found"}
            </h1>
            <p className="mt-1.5 text-xs text-slate-600 sm:text-sm">
              {locale === "ru"
                ? "Проверьте ссылку или запустите новый бесплатный поиск по вашему дереву."
                : locale === "uk"
                  ? "Перевірте посилання або запустіть новий безкоштовний пошук."
                  : "Check the link or run a fresh live search for your family tree."}
            </p>
            <Link
              href={ROUTES.home}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#172B4D] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#1E3A68] sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>
                {locale === "ru"
                  ? "Перейти в Roots Radar"
                  : locale === "uk"
                    ? "Перейти до Roots Radar"
                    : "Go to Roots Radar"}
              </span>
            </Link>
          </div>
        )}

        {!loading && !notFound && scanData && (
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
            onOpenUnlock={handleOpenUnlock}
            onConfirmUnlock={handleConfirmUnlock}
            onRetryDeepResearch={handleRetryDeepResearch}
            onEditTree={() => router.push(editRoute)}
            onResetTree={() => router.push(resetRoute)}
          />
        )}
      </main>

      <SiteFooter
        locale={locale}
        disclaimer={t.disclaimer}
        extraBottomPadding={tier === "basic" || tier === "deep_archive"}
      />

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
    </div>
  );
}

export default function SavedReportPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-[#F8F7F4]">
          <Loader2
            className="h-7 w-7 animate-spin text-[#172B4D]"
            aria-hidden="true"
          />
        </div>
      }
    >
      <SavedReportContent />
    </Suspense>
  );
}
