"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Clock, Sparkles } from "lucide-react";
import { Header } from "@/components/Header";
import { useLocale } from "@/components/LocaleProvider";
import { RootsResultsView } from "@/components/RootsResultsView";
import { RootsTreeBuilder } from "@/components/RootsTreeBuilder";
import { SimulatedSearchView } from "@/components/SimulatedSearchView";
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
  readLastReportId,
  readPendingCheckout,
  saveLastReportId,
  startLavaCheckout,
} from "@/lib/payments/startCheckout";
import {
  addParentsToTree,
  createInitialTree,
  hasPersonAnyName,
  type DeepArchiveAddon,
  type DeepResearchJobState,
  type FamilyTreeState,
  type FullDossierAddon,
  type PaidReportTier,
  type ReportTier,
  type TreeResearchStatusResponse,
  type TreeScanApiResponse,
  type TreeScanFullReport,
  type UserResearchContextInput,
} from "@/lib/tree/treeTypes";

type FunnelPhase = "tree" | "searching" | "results";

const IDLE_JOB: DeepResearchJobState = {
  status: "idle",
  targetTier: null,
  progress: 0,
  stageLabel: "",
};

const TREE_STORAGE_KEY = "roots_radar_tree_v1";

export default function TreeToolPage() {
  const router = useRouter();
  const { locale } = useLocale();
  const [phase, setPhase] = useState<FunnelPhase>("tree");
  const [tree, setTree] = useState<FamilyTreeState>(() => createInitialTree());
  const [scanData, setScanData] = useState<TreeScanApiResponse | null>(null);
  const [tier, setTier] = useState<ReportTier>("locked");
  const [fullReport, setFullReport] = useState<TreeScanFullReport | null>(null);
  const [deepJob, setDeepJob] = useState<DeepResearchJobState>(IDLE_JOB);
  const [deepArchiveAddon, setDeepArchiveAddon] =
    useState<DeepArchiveAddon | null>(null);
  const [fullDossierAddon, setFullDossierAddon] =
    useState<FullDossierAddon | null>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [quotaLimitInfo, setQuotaLimitInfo] = useState<{
    code: string;
    message: string;
    retryAfterSec?: number;
    lastScanId?: string;
  } | null>(null);
  const [showUnlockDialog, setShowUnlockDialog] = useState(false);
  const [preferredTier, setPreferredTier] =
    useState<PaidReportTier>("deep_archive");
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const t = TREE_TRANSLATIONS[locale];
  const quickTriggeredRef = useRef(false);

  const handleTreeChange = useCallback((next: FamilyTreeState) => {
    setTree(next);
    try {
      window.localStorage.setItem(TREE_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const runLiveScan = useCallback(
    async (targetTree: FamilyTreeState) => {
      const filledPeople = Object.values(targetTree).filter(hasPersonAnyName);
      const maxGen = filledPeople.reduce((m, p) => Math.max(m, p.generation), 0);
      const hasBirthPlace = filledPeople.some((p) =>
        Boolean(p.birthPlace?.trim())
      );
      const hasBirthYear = filledPeople.some((p) =>
        Boolean(p.birthYear?.trim())
      );
      const startedAt = Date.now();

      trackEvent("scan_started", {
        locale,
        peopleCount: filledPeople.length,
        generations: maxGen + 1,
        hasBirthPlace,
        hasBirthYear,
      });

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
        window.requestAnimationFrame(() => {
          window.scrollTo({ top: 0, behavior: "instant" });
        });
        setIsSearching(true);
        setPhase("searching");

      try {
        const res = await fetch("/api/tree-scan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tree: targetTree, locale }),
        });

        if (!res.ok) {
          if (res.status === 429) {
            const errBody = (await res.json().catch(() => ({}))) as {
              error?: string;
              code?: string;
              retryAfterSec?: number;
              lastScanId?: string;
            };
            const fallbackScanId =
              errBody.lastScanId || readLastReportId() || undefined;
            trackEvent("scan_rate_limited", {
              locale,
              code: errBody.code ?? "RATE_LIMITED",
            });
            setIsSearching(false);
            setQuotaLimitInfo({
              code: errBody.code ?? "DAILY_FREE_LIMIT_REACHED",
              message: errBody.error || t.tree.errorBanner,
              retryAfterSec: errBody.retryAfterSec,
              lastScanId: fallbackScanId,
            });
            setPhase("tree");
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

        trackEvent("scan_completed", {
          locale,
          scanId: data.scanId,
          leadsCount: data.teaser.totalLeads,
          bordersCount: data.teaser.borderMatchesCount,
          matchedCountries: data.teaser.matchedCountries,
          usedAi: data.teaser.usedAiSynthesis,
          durationMs: Date.now() - startedAt,
        });

        // Persist scanId in URL & localStorage so F5 or returning from payment restores the report
        saveLastReportId(data.scanId);
        window.history.replaceState(
          null,
          "",
          `/tree?scanId=${encodeURIComponent(data.scanId)}`
        );

        window.setTimeout(() => {
          setPhase("results");
          window.scrollTo({ top: 0, behavior: "instant" });
          window.requestAnimationFrame(() => {
            window.scrollTo({ top: 0, behavior: "instant" });
          });
        }, 280);
      } catch (err) {
        console.error("Live tree scan failed:", err);
        trackEvent("scan_failed", {
          locale,
          durationMs: Date.now() - startedAt,
        });
        setIsSearching(false);
        setSearchError(t.tree.errorBanner);
        setPhase("tree");
      }
    },
    [locale, t.tree.errorBanner]
  );

  // Hydrate saved tree from localStorage, handle ?quick=1 from landing widget, or restore ?scanId=...
  useEffect(() => {
    let cancelled = false;

    void (async () => {
      const searchParams = new URLSearchParams(window.location.search);
      const isQuick = searchParams.get("quick") === "1";
      const quickSurname = searchParams.get("surname")?.trim() ?? "";
      const quickPlace = searchParams.get("place")?.trim() ?? "";
      const quickYear = searchParams.get("year")?.trim() ?? "";

      if (isQuick && (quickSurname || quickPlace)) {
        if (quickTriggeredRef.current) return;
        quickTriggeredRef.current = true;

        let quickTree = createInitialTree();
        quickTree = addParentsToTree(quickTree, "self");
        quickTree = addParentsToTree(quickTree, "self.m");
        quickTree["self.m.m"] = {
          ...quickTree["self.m.m"],
          lastName: quickSurname,
          birthPlace: quickPlace,
          birthYear: quickYear,
        };

        handleTreeChange(quickTree);
        window.history.replaceState(null, "", "/tree");
        await runLiveScan(quickTree);
        return;
      }

      try {
        const saved = window.localStorage.getItem(TREE_STORAGE_KEY);
        if (saved && !cancelled) {
          const parsed = JSON.parse(saved) as FamilyTreeState;
          if (parsed && typeof parsed === "object" && parsed.self) {
            setTree(parsed);
          }
        }
      } catch {
        // Ignore storage errors
      }

      const urlScanId = searchParams.get("scanId")?.trim();
      if (!urlScanId || cancelled) return;

      try {
        const res = await fetch(
          `/api/tree-scan/${encodeURIComponent(urlScanId)}`,
          { cache: "no-store" }
        );
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as TreeScanApiResponse;
        if (cancelled) return;
        setScanData(data);
        setTier(data.tier);
        setUnlocked(data.unlocked);
        setFullReport(data.fullReport ?? null);
        setDeepJob(data.deepJob ?? IDLE_JOB);
        setDeepArchiveAddon(data.deepArchiveAddon ?? null);
        setFullDossierAddon(data.fullDossierAddon ?? null);
        setPhase("results");
      } catch {
        // Ignore restore errors
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [handleTreeChange, runLiveScan]);

  const activeSurnames = useMemo(() => {
    return Array.from(
      new Set(
        Object.values(tree)
          .map((p) => p.lastName.trim())
          .filter(Boolean)
      )
    ).slice(0, 6);
  }, [tree]);

  // Poll background Deep Research job while queued or running (€10 & €20 tiers)
  const shouldPollDeepJob =
    Boolean(scanData?.scanId) &&
    (deepJob.status === "queued" || deepJob.status === "running");

  useEffect(() => {
    if (!shouldPollDeepJob || !scanData?.scanId) return;
    let cancelled = false;

    const poll = async () => {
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
        // Keep polling on transient hiccups
      }
    };

    const intervalId = window.setInterval(poll, 2500);
    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [shouldPollDeepJob, scanData?.scanId]);

  // Auto-verify any pending Lava.top payment when returning to /tree via browser Back (Apple Pay / SBP)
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
        const data = (await res.json()) as {
          paid?: boolean;
          tier?: ReportTier;
        };
        if (data.paid) {
          clearPendingCheckout(pending.scanId);
          setShowUnlockDialog(false);
          setIsUnlocking(false);
          trackEvent("upgrade_confirmed", {
            locale,
            scanId: pending.scanId,
            targetTier: data.tier ?? pending.targetTier,
            chargedEur: pending.amountEur,
            provider: "lava_back_recovery",
          });
          router.push(`/report/${encodeURIComponent(pending.scanId)}`);
        }
      } catch {
        // Ignore transient network errors
      } finally {
        checking = false;
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void checkPendingPayment();
      }
    };

    void checkPendingPayment();
    window.addEventListener("pageshow", checkPendingPayment);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.removeEventListener("pageshow", checkPendingPayment);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [scanData?.scanId, locale, router]);

  useEffect(() => {
    trackEvent("tree_viewed", { locale });
  }, [locale]);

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

  const handleStartSearch = () => {
    void runLiveScan(tree);
  };

  const handleOpenUnlock = (pref?: PaidReportTier) => {
    const resolvedPref: PaidReportTier = pref
      ? pref
      : tier === "locked" || tier === "basic"
        ? "deep_archive"
        : "full_dossier";
    setPreferredTier(resolvedPref);
    setCheckoutError(null);
    setShowUnlockDialog(true);
    trackEvent("upgrade_modal_opened", {
      locale,
      scanId: scanData?.scanId,
      preferredTier: resolvedPref,
      currentTier: tier,
    });
  };

  const handleConfirmUnlock = async (
    targetTier: PaidReportTier,
    email: string,
    currency: LavaCurrency,
    paymentMethod: LavaPaymentMethod | undefined,
    userContext?: UserResearchContextInput
  ) => {
    if (!scanData) return;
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
        return;
      }

      if (!outcome.redirected) {
        setCheckoutError(outcome.error || t.tree.errorBanner);
        setIsUnlocking(false);
      }
    } catch (err) {
      console.error("Failed to start checkout:", err);
      setCheckoutError(t.tree.errorBanner);
      setIsUnlocking(false);
    }
  };

  const handleRetryDeepResearch = async () => {
    if (!scanData || tier === "locked" || tier === "basic") return;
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
    } catch (err) {
      console.error("Failed to retry deep research:", err);
    }
  };

  const handleEditTree = () => {
    setShowUnlockDialog(false);
    setSearchError(null);
    setPhase("tree");
  };

  const handleResetTree = () => {
    setShowUnlockDialog(false);
    setSearchError(null);
    handleTreeChange(createInitialTree());
    setScanData(null);
    setTier("locked");
    setFullReport(null);
    setDeepJob(IDLE_JOB);
    setDeepArchiveAddon(null);
    setFullDossierAddon(null);
    setUnlocked(false);
    window.history.replaceState(null, "", "/tree");
    setPhase("tree");
  };

  const hasStickyBottomBar =
    phase === "tree" ||
    (phase === "results" &&
      (!unlocked || tier === "basic" || tier === "deep_archive"));

  return (
    <div className="flex min-h-dvh flex-col">
      <Header locale={locale} />

      <main
        className={`mx-auto w-full max-w-6xl flex-1 space-y-5 px-3 py-5 sm:space-y-8 sm:px-6 sm:py-10 ${
          hasStickyBottomBar ? "pb-28 md:pb-10" : ""
        }`}
      >
        {phase === "tree" && (
          <section className="mx-auto max-w-2xl text-center">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#B8873B]/35 bg-[#FDF8EE] px-3 py-1 text-[11px] font-semibold text-[#8A6120] sm:mb-4 sm:px-3.5 sm:text-xs">
              <Sparkles
                className="h-3.5 w-3.5 text-[#B8873B]"
                aria-hidden="true"
              />
              <span>{t.hero.badge}</span>
            </div>

            <h1 className="text-[clamp(1.5rem,1.1rem+2.2vw,2.5rem)] font-extrabold leading-tight tracking-tight text-[#172B4D]">
              {t.hero.title}
            </h1>

            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:mt-3 sm:text-base">
              {t.hero.subtitle}
            </p>

            {/* Compact 3-step micro-onboarding strip */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[11px] font-medium text-slate-600 sm:text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1 shadow-2xs">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#172B4D] text-[10px] font-bold text-white">
                  1
                </span>
                <span>
                  {locale === "ru"
                    ? "Укажите бабушек/дедушек (до 1945 г.)"
                    : locale === "uk"
                      ? "Вкажіть бабусь/дідусів (до 1945 р.)"
                      : "Add grandparents (pre-1945)"}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1 shadow-2xs">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#2A6F4E] text-[10px] font-bold text-white">
                  2
                </span>
                <span>
                  {locale === "ru"
                    ? "Бесплатный поиск по архивам"
                    : locale === "uk"
                      ? "Безкоштовний пошук в архівах"
                      : "Free live archive scan"}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1 shadow-2xs">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#B8873B] text-[10px] font-bold text-white">
                  3
                </span>
                <span>
                  {locale === "ru"
                    ? "Архивные фонды, письма и план"
                    : locale === "uk"
                      ? "Архівні фонди, листи й план"
                      : "Archive fonds, letters & plan"}
                </span>
              </span>
            </div>
          </section>
        )}

        {phase === "tree" && quotaLimitInfo && (
          <div
            role="status"
            className="mx-auto max-w-2xl rounded-2xl border border-[#B8873B]/45 bg-gradient-to-br from-[#FDF8EE] via-white to-[#EEF7F2] p-5 shadow-md"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#B8873B]/35 bg-[#FDF8EE] text-[#8A6120]">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <h2 className="text-sm font-bold text-[#172B4D] sm:text-base">
                  {quotaLimitInfo.code === "DAILY_FREE_LIMIT_REACHED"
                    ? locale === "ru"
                      ? "Дневной лимит бесплатных сканов исчерпан (3 из 3)"
                      : locale === "uk"
                        ? "Денний ліміт безкоштовних сканів вичерпано (3 із 3)"
                        : "Daily free scan limit reached (3 of 3)"
                    : locale === "ru"
                      ? "Временная пауза перед следующим сканом"
                      : locale === "uk"
                        ? "Тимчасова пауза перед наступним сканом"
                        : "Short pause before the next scan"}
                </h2>
                <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {quotaLimitInfo.message}
                </p>
                {quotaLimitInfo.lastScanId && (
                  <div className="pt-1">
                    <Link
                      href={`/report/${encodeURIComponent(quotaLimitInfo.lastScanId)}`}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#172B4D] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#1E3A68] sm:text-sm"
                    >
                      <Sparkles
                        className="h-4 w-4 text-[#E4B865]"
                        aria-hidden="true"
                      />
                      <span>
                        {locale === "ru"
                          ? "Открыть мой последний отчёт и разблокировать €5"
                          : locale === "uk"
                            ? "Відкрити мій останній звіт і розблокувати €5"
                            : "Open my saved report & unlock €5 Deep Archive"}
                      </span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {phase === "tree" && searchError && (
          <div
            role="alert"
            className="mx-auto max-w-2xl rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-center text-xs font-medium text-rose-800 sm:text-sm"
          >
            {searchError}
          </div>
        )}

        {phase === "tree" && (
          <RootsTreeBuilder
            locale={locale}
            tree={tree}
            onChange={handleTreeChange}
            onSubmitSearch={handleStartSearch}
          />
        )}

        {phase === "searching" && (
          <div className="py-6 sm:py-10">
            <SimulatedSearchView
              locale={locale}
              surnames={activeSurnames}
              isLoading={isSearching}
            />
          </div>
        )}

        {phase === "results" && scanData && (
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
            onOpenUnlock={handleOpenUnlock}
            onRetryDeepResearch={handleRetryDeepResearch}
            onEditTree={handleEditTree}
            onResetTree={handleResetTree}
          />
        )}
      </main>

      <SiteFooter
        locale={locale}
        disclaimer={t.disclaimer}
        extraBottomPadding={hasStickyBottomBar}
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
