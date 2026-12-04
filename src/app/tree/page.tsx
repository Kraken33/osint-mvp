"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock, Plus, Sparkles, Trees } from "lucide-react";
import { CitizenshipTreeWizard } from "@/components/CitizenshipTreeWizard";
import { Header } from "@/components/Header";
import { useLocale } from "@/components/LocaleProvider";
import { RootsResultsView } from "@/components/RootsResultsView";
import { RootsTreeBuilder } from "@/components/RootsTreeBuilder";
import { SimulatedSearchView } from "@/components/SimulatedSearchView";
import { SiteFooter } from "@/components/SiteFooter";
import { UnlockDialog } from "@/components/UnlockDialog";
import { trackEvent } from "@/lib/analytics/track";
import { createDemoReportBundle } from "@/lib/demo/createDemoReport";
import { ONBOARDING_TRANSLATIONS } from "@/lib/i18n/onboardingTranslations";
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
  type GenealogyFocus,
  type OnboardingEntryMode,
  type PaidReportTier,
  type PersonRelation,
  type ReportTier,
  type TreeResearchStatusResponse,
  type TreeScanApiResponse,
  type TreeScanFullReport,
  type UserIntent,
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

const RELATION_TO_NODE_ID: Record<PersonRelation, string> = {
  self: "self",
  mother: "self.m",
  father: "self.f",
  maternal_gm: "self.m.m",
  maternal_gf: "self.m.f",
  paternal_gm: "self.f.m",
  paternal_gf: "self.f.f",
  great_gm: "self.m.m.m",
  great_gf: "self.m.m.f",
};

function buildQuickAncestorTree(params: {
  relation: PersonRelation;
  firstName: string;
  lastName: string;
  middleName: string;
  birthPlace: string;
  birthYear: string;
}): FamilyTreeState {
  const targetNodeId = RELATION_TO_NODE_ID[params.relation] ?? "self.m.m";
  let next = createInitialTree();
  const parts = targetNodeId.split(".");
  let current = "self";
  for (let i = 1; i < parts.length; i += 1) {
    next = addParentsToTree(next, current);
    current = `${current}.${parts[i]}`;
  }
  if (next[targetNodeId]) {
    next[targetNodeId] = {
      ...next[targetNodeId],
      firstName: params.firstName,
      lastName: params.lastName,
      middleName: params.middleName,
      birthPlace: params.birthPlace,
      birthYear: params.birthYear,
    };
  }
  return next;
}

const GENEALOGY_FOCUS_KEYS: GenealogyFocus[] = [
  "surname_origin",
  "town_history",
  "relatives",
  "war_archives",
];

function buildTreeRouteUrl(opts: {
  intent: UserIntent;
  mode: OnboardingEntryMode;
  wstep?: "select" | "fill" | "review";
}): string {
  const params = new URLSearchParams();
  params.set("intent", opts.intent);
  params.set("mode", opts.mode);
  if (opts.mode === "wizard" && opts.wstep) {
    params.set("wstep", opts.wstep);
  }
  return `/tree?${params.toString()}`;
}

function pushUrlIfChanged(nextUrl: string): void {
  if (typeof window === "undefined") return;
  const current = `${window.location.pathname}${window.location.search}`;
  if (current !== nextUrl) {
    window.history.pushState(null, "", nextUrl);
  }
}

export default function TreeToolPage() {
  const router = useRouter();
  const { locale } = useLocale();
  const [phase, setPhase] = useState<FunnelPhase>("tree");
  const [intent, setIntent] = useState<UserIntent>("citizenship");
  const [entryMode, setEntryMode] = useState<OnboardingEntryMode>("wizard");
  const [knowsBenefits, setKnowsBenefits] = useState<boolean | undefined>(
    undefined
  );
  const [genealogyFocus, setGenealogyFocus] = useState<GenealogyFocus[]>([]);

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
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [demoViewTier, setDemoViewTier] = useState<"basic" | "full_dossier">(
    "basic"
  );

  const demoBundle = useMemo(
    () => (isDemoMode ? createDemoReportBundle(locale) : null),
    [isDemoMode, locale]
  );

  const t = TREE_TRANSLATIONS[locale];
  const ot = ONBOARDING_TRANSLATIONS[locale];
  const quickTriggeredRef = useRef(false);
  const localeRef = useRef(locale);
  const scanDataRef = useRef<TreeScanApiResponse | null>(null);
  const runLiveScanRef = useRef<
    | ((
        targetTree: FamilyTreeState,
        scanOpts?: {
          intent?: UserIntent;
          entryMode?: OnboardingEntryMode;
          knowsBenefits?: boolean;
          genealogyFocus?: GenealogyFocus[];
        }
      ) => Promise<void>)
    | null
  >(null);

  const handleTreeChange = useCallback((next: FamilyTreeState) => {
    setTree(next);
    try {
      window.localStorage.setItem(TREE_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const runLiveScan = useCallback(
    async (
      targetTree: FamilyTreeState,
      scanOpts?: {
        intent?: UserIntent;
        entryMode?: OnboardingEntryMode;
        knowsBenefits?: boolean;
        genealogyFocus?: GenealogyFocus[];
      }
    ) => {
      const resolvedIntent = scanOpts?.intent ?? intent;
      const resolvedEntryMode = scanOpts?.entryMode ?? entryMode;
      const resolvedKnows = scanOpts?.knowsBenefits ?? knowsBenefits;
      const resolvedFocus = scanOpts?.genealogyFocus ?? genealogyFocus;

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
        intent: resolvedIntent,
        entryMode: resolvedEntryMode,
        knowsBenefits: resolvedKnows,
        peopleCount: filledPeople.length,
        generations: maxGen + 1,
        hasBirthPlace,
        hasBirthYear,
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
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: "instant" });
      });
      setIsSearching(true);
      setPhase("searching");

      try {
        const res = await fetch("/api/tree-scan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tree: targetTree,
            locale,
            intent: resolvedIntent,
            entryMode: resolvedEntryMode,
            knowsBenefits: resolvedKnows,
            genealogyFocus: resolvedFocus,
          }),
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
          intent: resolvedIntent,
          entryMode: resolvedEntryMode,
          scanId: data.scanId,
          leadsCount: data.teaser.totalLeads,
          bordersCount: data.teaser.borderMatchesCount,
          matchedCountries: data.teaser.matchedCountries,
          usedAi: data.teaser.usedAiSynthesis,
          durationMs: Date.now() - startedAt,
        });

        saveLastReportId(data.scanId);
        pushUrlIfChanged(`/tree?scanId=${encodeURIComponent(data.scanId)}`);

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
    [entryMode, genealogyFocus, intent, knowsBenefits, locale, t.tree.errorBanner]
  );

  useEffect(() => {
    localeRef.current = locale;
  }, [locale]);

  useEffect(() => {
    runLiveScanRef.current = runLiveScan;
  }, [runLiveScan]);

  useEffect(() => {
    scanDataRef.current = scanData;
  }, [scanData]);

  // Hydrate URL intent/mode, handle ?quick=1 from 3-step onboarding, or restore ?scanId=... (once on mount)
  useEffect(() => {
    let cancelled = false;

    const restoreScanById = async (urlScanId: string) => {
      if (scanDataRef.current?.scanId === urlScanId) {
        setPhase("results");
        return;
      }
      try {
        const res = await fetch(
          `/api/tree-scan/${encodeURIComponent(urlScanId)}`,
          { cache: "no-store" }
        );
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as TreeScanApiResponse;
        if (cancelled) return;
        if (data.teaser.intent) setIntent(data.teaser.intent);
        if (data.teaser.entryMode) setEntryMode(data.teaser.entryMode);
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
    };

    void (async () => {
      const searchParams = new URLSearchParams(window.location.search);
      const urlIntent: UserIntent =
        searchParams.get("intent") === "genealogy"
          ? "genealogy"
          : "citizenship";
      const rawMode = searchParams.get("mode");
      const urlMode: OnboardingEntryMode =
        rawMode === "quick" || rawMode === "wizard" || rawMode === "tree"
          ? rawMode
          : urlIntent === "genealogy"
            ? "tree"
            : "wizard";
      const urlKnowsParam = searchParams.get("knowsBenefits");
      const urlKnows =
        urlKnowsParam === "1"
          ? true
          : urlKnowsParam === "0"
            ? false
            : undefined;

      setIntent(urlIntent);
      setEntryMode(urlMode);
      if (typeof urlKnows === "boolean") setKnowsBenefits(urlKnows);

      const isDemo = searchParams.get("demo") === "1";
      if (isDemo) {
        if (quickTriggeredRef.current) return;
        quickTriggeredRef.current = true;

        const activeLocale = localeRef.current;
        trackEvent("tree_example_used", {
          locale: activeLocale,
          mode: "prefilled_demo",
        });
        setIsDemoMode(true);
        setDemoViewTier("basic");
        setPhase("results");
        window.scrollTo({ top: 0, behavior: "instant" });
        return;
      }

      const isQuick = searchParams.get("quick") === "1";
      const quickSurname = searchParams.get("surname")?.trim() ?? "";
      const quickFirstName = searchParams.get("firstName")?.trim() ?? "";
      const quickMiddleName = searchParams.get("middleName")?.trim() ?? "";
      const quickPlace = searchParams.get("place")?.trim() ?? "";
      const quickYear = searchParams.get("year")?.trim() ?? "";
      const rawRelation = searchParams.get("relation") as PersonRelation | null;
      const quickRelation: PersonRelation =
        rawRelation && rawRelation in RELATION_TO_NODE_ID
          ? rawRelation
          : "maternal_gm";

      if (isQuick && (quickSurname || quickFirstName || quickPlace)) {
        if (quickTriggeredRef.current) return;
        quickTriggeredRef.current = true;

        const quickTree = buildQuickAncestorTree({
          relation: quickRelation,
          firstName: quickFirstName,
          lastName: quickSurname,
          middleName: quickMiddleName,
          birthPlace: quickPlace,
          birthYear: quickYear,
        });

        handleTreeChange(quickTree);
        // Replace ?quick=1 with clean review URL so pressing Back from Results lands on the filled ancestor review
        window.history.replaceState(
          null,
          "",
          buildTreeRouteUrl({
            intent: urlIntent,
            mode: "wizard",
            wstep: "review",
          })
        );
        await runLiveScanRef.current?.(quickTree, {
          intent: urlIntent,
          entryMode: "quick",
          knowsBenefits: urlKnows,
        });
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
      await restoreScanById(urlScanId);
    })();

    // Sync browser Back/Forward across /tree modes, wizard steps, and results
    const onPopState = () => {
      if (window.location.pathname !== "/tree") return;
      const params = new URLSearchParams(window.location.search);
      if (params.get("demo") === "1") {
        setIsDemoMode(true);
        setPhase("results");
        return;
      }
      setIsDemoMode(false);
      const urlScanId = params.get("scanId")?.trim();
      if (urlScanId) {
        void restoreScanById(urlScanId);
        return;
      }
      const nextIntent: UserIntent =
        params.get("intent") === "genealogy" ? "genealogy" : "citizenship";
      const rawMode = params.get("mode");
      const nextMode: OnboardingEntryMode =
        rawMode === "tree" || rawMode === "wizard"
          ? rawMode
          : nextIntent === "genealogy"
            ? "tree"
            : "wizard";
      setIntent(nextIntent);
      setEntryMode(nextMode);
      setPhase("tree");
    };

    window.addEventListener("popstate", onPopState);
    return () => {
      cancelled = true;
      window.removeEventListener("popstate", onPopState);
    };
  }, [handleTreeChange]);

  const activeSurnames = useMemo(() => {
    return Array.from(
      new Set(
        Object.values(tree)
          .map((p) => p.lastName.trim())
          .filter(Boolean)
      )
    ).slice(0, 6);
  }, [tree]);

  // Poll background Deep Research job while queued or running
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

  // Auto-verify any pending Lava.top payment when returning via browser Back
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
    trackEvent("tree_viewed", { locale, intent, entryMode });
  }, [entryMode, intent, locale]);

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

  const handleExpandGrandparents = () => {
    let next = addParentsToTree(tree, "self");
    next = addParentsToTree(next, "self.m");
    next = addParentsToTree(next, "self.f");
    handleTreeChange(next);
  };

  const toggleGenealogyFocus = (key: GenealogyFocus) => {
    setGenealogyFocus((prev) => {
      const next = prev.includes(key)
        ? prev.filter((item) => item !== key)
        : [...prev, key];
      trackEvent("genealogy_focus_selected", { locale, focus: next });
      return next;
    });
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
        setIsUnlocking(false);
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
    if (isDemoMode && demoBundle) {
      setIsDemoMode(false);
      handleTreeChange(demoBundle.tree);
    }
    const nextMode: OnboardingEntryMode =
      intent === "citizenship" && entryMode === "quick" ? "wizard" : entryMode;
    if (nextMode !== entryMode) {
      setEntryMode(nextMode);
    }
    pushUrlIfChanged(
      buildTreeRouteUrl({
        intent,
        mode: nextMode,
        wstep: nextMode === "wizard" ? "review" : undefined,
      })
    );
    setPhase("tree");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleResetTree = () => {
    setIsDemoMode(false);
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
    const nextMode: OnboardingEntryMode =
      intent === "genealogy" ? "tree" : "wizard";
    setEntryMode(nextMode);
    pushUrlIfChanged(
      buildTreeRouteUrl({
        intent,
        mode: nextMode,
        wstep: nextMode === "wizard" ? "select" : undefined,
      })
    );
    setPhase("tree");
  };

  const isVisualTreeVisible =
    phase === "tree" && (intent === "genealogy" || entryMode === "tree");

  const hasStickyBottomBar = isVisualTreeVisible;

  return (
    <div className="flex min-h-dvh flex-col">
      <Header locale={locale} />

      <main
        className={`mx-auto w-full max-w-6xl flex-1 space-y-5 px-3 py-5 sm:space-y-7 sm:px-6 sm:py-9 ${
          hasStickyBottomBar ? "pb-28 md:pb-10" : ""
        }`}
      >
        {phase === "tree" && (
          <div className="mx-auto max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link
                href="/?step=mode"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-[#172B4D]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {locale === "ru"
                    ? "Изменить способ проверки"
                    : locale === "uk"
                      ? "Змінити спосіб перевірки"
                      : "Change check mode"}
                </span>
              </Link>
            </div>

            {intent === "genealogy" ? (
              <section className="space-y-3 text-center">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#B8873B]/35 bg-[#FDF8EE] px-3 py-1 text-[11px] font-semibold text-[#8A6120] sm:text-xs">
                  <Trees className="h-3.5 w-3.5 text-[#B8873B]" aria-hidden="true" />
                  <span>{ot.genealogySetup.badge}</span>
                </div>
                <h1 className="text-[clamp(1.45rem,1.1rem+2vw,2.35rem)] font-extrabold leading-tight tracking-tight text-[#172B4D]">
                  {ot.genealogySetup.title}
                </h1>
                <p className="mx-auto max-w-2xl text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {ot.genealogySetup.subtitle}
                </p>

                {/* Optional Genealogy Focus Chips */}
                <div className="pt-1 space-y-2">
                  <div className="text-[11px] font-bold text-slate-500">
                    {ot.genealogySetup.focusLabel}
                  </div>
                  <div className="flex flex-wrap justify-center gap-1.5">
                    {GENEALOGY_FOCUS_KEYS.map((fk) => {
                      const active = genealogyFocus.includes(fk);
                      return (
                        <button
                          key={fk}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleGenealogyFocus(fk)}
                          className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                            active
                              ? "border-[#172B4D] bg-[#172B4D] text-white"
                              : "border-stone-200 bg-white text-slate-700 hover:border-[#B8873B]"
                          }`}
                        >
                          {ot.genealogySetup.focusOptions[fk]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {!tree["self.m.m"] && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={handleExpandGrandparents}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#2A6F4E]/35 bg-[#EEF7F2] px-3.5 py-2 text-xs font-bold text-[#1E4F38] transition hover:bg-[#2A6F4E] hover:text-white"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{ot.genealogySetup.expandGrandparentsBtn}</span>
                    </button>
                  </div>
                )}
              </section>
            ) : entryMode === "tree" ? (
              <section className="mx-auto max-w-2xl text-center">
                <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[#B8873B]/35 bg-[#FDF8EE] px-3 py-1 text-[11px] font-semibold text-[#8A6120] sm:text-xs">
                  <Sparkles className="h-3.5 w-3.5 text-[#B8873B]" aria-hidden="true" />
                  <span>{t.hero.badge}</span>
                </div>
                <h1 className="text-[clamp(1.45rem,1.1rem+2vw,2.35rem)] font-extrabold leading-tight tracking-tight text-[#172B4D]">
                  {t.hero.title}
                </h1>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {t.hero.subtitle}
                </p>
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEntryMode("wizard");
                      pushUrlIfChanged(
                        buildTreeRouteUrl({
                          intent: "citizenship",
                          mode: "wizard",
                          wstep:
                            Object.values(tree).filter(hasPersonAnyName)
                              .length > 0
                              ? "review"
                              : "select",
                        })
                      );
                    }}
                    className="text-xs font-semibold text-[#8A6120] underline-offset-2 hover:text-[#172B4D] hover:underline"
                  >
                    {locale === "ru"
                      ? "← Вернуться к пошаговому мастеру"
                      : locale === "uk"
                        ? "← Повернутися до покрокового майстра"
                        : "← Switch back to step-by-step wizard"}
                  </button>
                </div>
              </section>
            ) : null}
          </div>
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
                          ? "Открыть мой последний отчёт"
                          : locale === "uk"
                            ? "Відкрити мій останній звіт"
                            : "Open my saved report"}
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

        {phase === "tree" && intent === "citizenship" && entryMode !== "tree" && (
          <CitizenshipTreeWizard
            locale={locale}
            tree={tree}
            onChange={handleTreeChange}
            onSubmitSearch={handleStartSearch}
            onSwitchToVisualTree={() => {
              setEntryMode("tree");
              pushUrlIfChanged(
                buildTreeRouteUrl({ intent: "citizenship", mode: "tree" })
              );
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        )}

        {isVisualTreeVisible && (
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

        {phase === "results" && isDemoMode && demoBundle && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-[#B8873B]/45 bg-gradient-to-br from-[#FDF8EE] via-white to-[#EEF7F2] p-4 shadow-sm sm:p-5 print:hidden">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B8873B]/40 bg-white/90 px-2.5 py-0.5 text-[11px] font-bold text-[#8A6120]">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    {locale === "ru"
                      ? "Демо-пример отчёта"
                      : locale === "uk"
                        ? "Демо-приклад звіту"
                        : "Sample Demo Report"}
                  </span>
                  <p className="text-xs leading-relaxed text-slate-700 sm:text-sm">
                    {locale === "ru"
                      ? "Готовый пример для семьи Ковальских–Мельник–Шнайдер (Львов 1932 · Черновцы 1930 · Энгельс 1934). Переключайте режимы ниже или проверьте своих предков бесплатно."
                      : locale === "uk"
                        ? "Готовий приклад для родини Ковальських–Мельник–Шнайдер (Львів 1932 · Чернівці 1930 · Енгельс 1934). Перемикайте режими нижче або перевірте своїх предків безкоштовно."
                        : "Pre-filled sample for the Kowalski–Melnik–Schneider family (Lviv 1932 · Chernivtsi 1930 · Engels 1934). Toggle tiers below or check your own ancestors for free."}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                  <div
                    role="group"
                    aria-label={
                      locale === "ru"
                        ? "Режим просмотра демо-отчёта"
                        : locale === "uk"
                          ? "Режим перегляду демо-звіту"
                          : "Demo report preview tier"
                    }
                    className="inline-flex rounded-xl border border-stone-200 bg-white p-0.5 text-xs font-semibold shadow-2xs"
                  >
                    <button
                      type="button"
                      aria-pressed={demoViewTier === "basic"}
                      onClick={() => setDemoViewTier("basic")}
                      className={`!min-h-0 rounded-lg px-2.5 py-1.5 transition ${
                        demoViewTier === "basic"
                          ? "bg-[#172B4D] text-white"
                          : "text-slate-600 hover:text-[#172B4D]"
                      }`}
                    >
                      {locale === "ru"
                        ? "Бесплатный"
                        : locale === "uk"
                          ? "Безкоштовний"
                          : "Free Report"}
                    </button>
                    <button
                      type="button"
                      aria-pressed={demoViewTier === "full_dossier"}
                      onClick={() => setDemoViewTier("full_dossier")}
                      className={`!min-h-0 rounded-lg px-2.5 py-1.5 transition ${
                        demoViewTier === "full_dossier"
                          ? "bg-[#172B4D] text-white"
                          : "text-slate-600 hover:text-[#172B4D]"
                      }`}
                    >
                      {locale === "ru"
                        ? "Полное досье (€15)"
                        : locale === "uk"
                          ? "Повне досьє (€15)"
                          : "Full Dossier (€15)"}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      handleResetTree();
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-[#172B4D] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#1E3A68]"
                  >
                    <span>
                      {locale === "ru"
                        ? "Проверить свои корни"
                        : locale === "uk"
                          ? "Перевірити своє коріння"
                          : "Check my own roots"}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            <RootsResultsView
              locale={locale}
              scanId={undefined}
              tree={demoBundle.tree}
              tier={demoViewTier}
              teaser={demoBundle.scanData.teaser}
              fullReport={demoBundle.fullReport}
              deepJob={
                demoViewTier === "full_dossier"
                  ? demoBundle.completedDeepJob
                  : IDLE_JOB
              }
              deepArchiveAddon={
                demoViewTier === "full_dossier"
                  ? demoBundle.deepArchiveAddon
                  : null
              }
              fullDossierAddon={
                demoViewTier === "full_dossier"
                  ? demoBundle.fullDossierAddon
                  : null
              }
              unlocked={true}
              isUnlocking={false}
              checkoutError={null}
              onOpenUnlock={() => {
                setDemoViewTier("full_dossier");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              onConfirmUnlock={undefined}
              onRetryDeepResearch={() => {}}
              onEditTree={handleEditTree}
              onResetTree={handleResetTree}
            />
          </div>
        )}

        {phase === "results" && !isDemoMode && scanData && (
          <RootsResultsView
            locale={locale}
            scanId={scanData.scanId}
            tree={tree}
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
