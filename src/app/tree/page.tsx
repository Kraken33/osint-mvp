"use client";

import { useEffect, useMemo, useState } from "react";
import { Sparkles } from "lucide-react";
import { Header } from "@/components/Header";
import { useLocale } from "@/components/LocaleProvider";
import { RootsResultsView } from "@/components/RootsResultsView";
import { RootsTreeBuilder } from "@/components/RootsTreeBuilder";
import { SimulatedSearchView } from "@/components/SimulatedSearchView";
import { UnlockDialog } from "@/components/UnlockDialog";
import { TREE_TRANSLATIONS } from "@/lib/i18n/treeTranslations";
import {
  createInitialTree,
  type DeepArchiveAddon,
  type DeepResearchJobState,
  type FamilyTreeState,
  type FullDossierAddon,
  type PaidReportTier,
  type ReportTier,
  type TreeResearchStatusResponse,
  type TreeScanApiResponse,
  type TreeScanFullReport,
  type TreeUnlockApiResponse,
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
  const { locale, setLocale } = useLocale();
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
  const [showUnlockDialog, setShowUnlockDialog] = useState(false);
  const [preferredTier, setPreferredTier] =
    useState<PaidReportTier>("deep_archive");
  const [isUnlocking, setIsUnlocking] = useState(false);

  const t = TREE_TRANSLATIONS[locale];

  // Hydrate saved tree from localStorage and restore saved scan from ?scanId=... on reload
  useEffect(() => {
    let cancelled = false;

    void (async () => {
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

      const urlScanId = new URLSearchParams(window.location.search)
        .get("scanId")
        ?.trim();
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
  }, []);

  const handleTreeChange = (next: FamilyTreeState) => {
    setTree(next);
    try {
      window.localStorage.setItem(TREE_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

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

  const handleStartSearch = async () => {
    setSearchError(null);
    setScanData(null);
    setTier("locked");
    setFullReport(null);
    setDeepJob(IDLE_JOB);
    setDeepArchiveAddon(null);
    setFullDossierAddon(null);
    setUnlocked(false);
    setShowUnlockDialog(false);
    setIsSearching(true);
    setPhase("searching");

    try {
      const res = await fetch("/api/tree-scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tree, locale }),
      });

      if (!res.ok) {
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

      // Persist scanId in URL so F5 restores the saved Supabase report
      window.history.replaceState(
        null,
        "",
        `/tree?scanId=${encodeURIComponent(data.scanId)}`
      );

      window.setTimeout(() => {
        setPhase("results");
      }, 280);
    } catch (err) {
      console.error("Live tree scan failed:", err);
      setIsSearching(false);
      setSearchError(t.tree.errorBanner);
      setPhase("tree");
    }
  };

  const handleOpenUnlock = (pref?: PaidReportTier) => {
    if (pref) {
      setPreferredTier(pref);
    } else if (tier === "locked" || tier === "basic") {
      setPreferredTier("deep_archive");
    } else {
      setPreferredTier("full_dossier");
    }
    setShowUnlockDialog(true);
  };

  const handleConfirmUnlock = async (
    targetTier: PaidReportTier,
    email?: string,
    userContext?: UserResearchContextInput
  ) => {
    if (!scanData) return;
    setIsUnlocking(true);

    try {
      const res = await fetch("/api/tree-unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scanId: scanData.scanId,
          targetTier,
          email,
          userNotes: userContext?.notes,
          attachments: userContext?.attachments,
        }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = (await res.json()) as TreeUnlockApiResponse;
      setTier(data.tier);
      setFullReport(data.fullReport);
      setDeepJob(data.deepJob);
      if (data.deepArchiveAddon) setDeepArchiveAddon(data.deepArchiveAddon);
      if (data.fullDossierAddon) setFullDossierAddon(data.fullDossierAddon);
      setUnlocked(true);
      setShowUnlockDialog(false);
    } catch (err) {
      console.error("Failed to unlock report:", err);
      setSearchError(t.tree.errorBanner);
      setShowUnlockDialog(false);
    } finally {
      setIsUnlocking(false);
    }
  };

  const handleRetryDeepResearch = async () => {
    if (!scanData || tier === "locked" || tier === "basic") return;
    await handleConfirmUnlock(tier);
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
    phase === "tree" || (phase === "results" && !unlocked);

  return (
    <div className="flex min-h-dvh flex-col">
      <Header locale={locale} onLocaleChange={setLocale} />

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
          </section>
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

      <footer
        className={`border-t border-stone-200 bg-[#F8F7F4] pt-5 text-center text-xs text-slate-500 print:hidden ${
          hasStickyBottomBar ? "pb-24 md:pb-5" : "pb-5"
        }`}
      >
        <div className="mx-auto max-w-4xl px-4">{t.disclaimer}</div>
      </footer>

      {scanData && (
        <UnlockDialog
          key={`${tier}-${preferredTier}-${showUnlockDialog ? "open" : "closed"}`}
          open={showUnlockDialog}
          locale={locale}
          isUnlocking={isUnlocking}
          currentTier={tier}
          initialSelectedTier={preferredTier}
          matchedCountries={scanData.teaser.matchedCountries}
          onClose={() => setShowUnlockDialog(false)}
          onConfirmUnlock={handleConfirmUnlock}
        />
      )}
    </div>
  );
}
