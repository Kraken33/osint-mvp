"use client";

import { useMemo, useState } from "react";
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
  type FamilyTreeState,
  type TreeScanApiResponse,
  type TreeScanFullReport,
  type TreeUnlockApiResponse,
} from "@/lib/tree/treeTypes";

type FunnelPhase = "tree" | "searching" | "results";

export default function TreeToolPage() {
  const { locale, setLocale } = useLocale();
  const [phase, setPhase] = useState<FunnelPhase>("tree");
  const [tree, setTree] = useState<FamilyTreeState>(() => createInitialTree());
  const [scanData, setScanData] = useState<TreeScanApiResponse | null>(null);
  const [fullReport, setFullReport] = useState<TreeScanFullReport | null>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [showUnlockDialog, setShowUnlockDialog] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState(false);

  const t = TREE_TRANSLATIONS[locale];

  const activeSurnames = useMemo(() => {
    return Array.from(
      new Set(
        Object.values(tree)
          .map((p) => p.lastName.trim())
          .filter(Boolean)
      )
    ).slice(0, 6);
  }, [tree]);

  const handleStartSearch = async () => {
    setSearchError(null);
    setScanData(null);
    setFullReport(null);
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
      setUnlocked(data.unlocked);
      setFullReport(data.fullReport ?? null);
      setIsSearching(false);

      // Brief beat at 100% progress before transitioning to results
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

  const handleConfirmUnlock = async () => {
    if (!scanData) return;
    setIsUnlocking(true);

    try {
      const res = await fetch("/api/tree-unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scanId: scanData.scanId }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = (await res.json()) as TreeUnlockApiResponse;
      setFullReport(data.fullReport);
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

  const handleEditTree = () => {
    setShowUnlockDialog(false);
    setSearchError(null);
    setPhase("tree");
  };

  const handleResetTree = () => {
    setShowUnlockDialog(false);
    setSearchError(null);
    setTree(createInitialTree());
    setScanData(null);
    setFullReport(null);
    setUnlocked(false);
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
            onChange={setTree}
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
            teaser={scanData.teaser}
            fullReport={fullReport}
            unlocked={unlocked}
            onOpenUnlock={() => setShowUnlockDialog(true)}
            onEditTree={handleEditTree}
            onResetTree={handleResetTree}
          />
        )}
      </main>

      <footer
        className={`border-t border-stone-200 bg-[#F8F7F4] pt-5 text-center text-xs text-slate-500 ${
          hasStickyBottomBar ? "pb-24 md:pb-5" : "pb-5"
        }`}
      >
        <div className="mx-auto max-w-4xl px-4">{t.disclaimer}</div>
      </footer>

      {scanData && (
        <UnlockDialog
          open={showUnlockDialog}
          locale={locale}
          isUnlocking={isUnlocking}
          matchedCountries={scanData.teaser.matchedCountries}
          onClose={() => setShowUnlockDialog(false)}
          onConfirmUnlock={handleConfirmUnlock}
        />
      )}
    </div>
  );
}
