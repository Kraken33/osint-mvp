"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { Header } from "@/components/Header";
import { useLocale } from "@/components/LocaleProvider";
import { RootsResultsView } from "@/components/RootsResultsView";
import { RootsTreeBuilder } from "@/components/RootsTreeBuilder";
import { SimulatedSearchView } from "@/components/SimulatedSearchView";
import { UnlockDialog } from "@/components/UnlockDialog";
import { TREE_TRANSLATIONS } from "@/lib/i18n/treeTranslations";
import { generateMockResults } from "@/lib/mock/generateMockResults";
import {
  createInitialTree,
  type FamilyTreeState,
  type MockScanResult,
} from "@/lib/tree/treeTypes";

type FunnelPhase = "tree" | "searching" | "results";

export default function TreeToolPage() {
  const { locale, setLocale } = useLocale();
  const [phase, setPhase] = useState<FunnelPhase>("tree");
  const [tree, setTree] = useState<FamilyTreeState>(() => createInitialTree());
  const [mockResult, setMockResult] = useState<MockScanResult | null>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [showUnlockDialog, setShowUnlockDialog] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState(false);

  const t = TREE_TRANSLATIONS[locale];

  const handleStartSearch = () => {
    const generated = generateMockResults(tree, locale);
    setMockResult(generated);
    setUnlocked(false);
    setShowUnlockDialog(false);
    setPhase("searching");
  };

  const handleSearchComplete = () => {
    setPhase("results");
  };

  const handleConfirmUnlock = () => {
    setIsUnlocking(true);
    window.setTimeout(() => {
      setUnlocked(true);
      setIsUnlocking(false);
      setShowUnlockDialog(false);
    }, 650);
  };

  const handleEditTree = () => {
    setShowUnlockDialog(false);
    setPhase("tree");
  };

  const handleResetTree = () => {
    setShowUnlockDialog(false);
    setTree(createInitialTree());
    setMockResult(null);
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
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-300 sm:mb-4 sm:px-3.5 sm:text-xs">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.hero.badge}</span>
            </div>

            <h1 className="text-[clamp(1.5rem,1.1rem+2.2vw,2.5rem)] font-extrabold leading-tight tracking-tight text-white">
              {t.hero.title}
            </h1>

            <p className="mt-2.5 text-sm leading-relaxed text-slate-300 sm:mt-3 sm:text-base">
              {t.hero.subtitle}
            </p>
          </section>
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
              surnames={mockResult?.surnamesAnalyzed ?? []}
              onComplete={handleSearchComplete}
            />
          </div>
        )}

        {phase === "results" && mockResult && (
          <RootsResultsView
            locale={locale}
            result={mockResult}
            unlocked={unlocked}
            onOpenUnlock={() => setShowUnlockDialog(true)}
            onEditTree={handleEditTree}
            onResetTree={handleResetTree}
          />
        )}
      </main>

      <footer
        className={`border-t border-slate-800/80 bg-slate-950/80 pt-5 text-center text-xs text-slate-400 ${
          hasStickyBottomBar ? "pb-24 md:pb-5" : "pb-5"
        }`}
      >
        <div className="mx-auto max-w-4xl px-4">{t.disclaimer}</div>
      </footer>

      {mockResult && (
        <UnlockDialog
          open={showUnlockDialog}
          locale={locale}
          isUnlocking={isUnlocking}
          matchedCountries={mockResult.matchedCountries}
          onClose={() => setShowUnlockDialog(false)}
          onConfirmUnlock={handleConfirmUnlock}
        />
      )}
    </div>
  );
}
