"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, BookOpen, Trees } from "lucide-react";
import { useLocale } from "@/components/LocaleProvider";
import { RootsTreeBuilder } from "@/components/RootsTreeBuilder";
import { ScanSessionRunner } from "@/components/ScanSessionRunner";
import { ONBOARDING_TRANSLATIONS } from "@/lib/i18n/onboardingTranslations";
import { ROUTES } from "@/lib/routes";
import { GENEALOGY_TREE_STORAGE_KEY } from "@/lib/tree/citizenshipAncestors";
import {
  createInitialTree,
  hasPersonAnyName,
  type FamilyTreeState,
  type GenealogyFocus,
} from "@/lib/tree/treeTypes";

const FOCUS_OPTIONS: GenealogyFocus[] = [
  "surname_origin",
  "town_history",
  "relatives",
  "war_archives",
];

export function GenealogyTreeWorkspaceView() {
  const searchParams = useSearchParams();
  const { locale } = useLocale();
  const ob = ONBOARDING_TRANSLATIONS[locale];
  const isDemo = searchParams.get("demo") === "1";

  const [tree, setTree] = useState<FamilyTreeState>(() => createInitialTree());
  const [focus, setFocus] = useState<GenealogyFocus[]>([
    "surname_origin",
    "town_history",
  ]);

  useEffect(() => {
    let cancelled = false;
    const raf = window.requestAnimationFrame(() => {
      if (cancelled) return;
      try {
        const saved = window.localStorage.getItem(GENEALOGY_TREE_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as FamilyTreeState;
          if (
            parsed &&
            typeof parsed === "object" &&
            parsed.self &&
            Object.values(parsed).some(hasPersonAnyName)
          ) {
            setTree(parsed);
          }
        }
      } catch {
        // Ignore storage failures
      }
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
    };
  }, []);

  const handleTreeChange = useCallback((next: FamilyTreeState) => {
    setTree(next);
    try {
      if (Object.values(next).some(hasPersonAnyName)) {
        window.localStorage.setItem(
          GENEALOGY_TREE_STORAGE_KEY,
          JSON.stringify(next)
        );
      } else {
        window.localStorage.removeItem(GENEALOGY_TREE_STORAGE_KEY);
      }
    } catch {
      // Ignore storage failures
    }
  }, []);

  const toggleFocus = (item: GenealogyFocus) => {
    setFocus((prev) =>
      prev.includes(item)
        ? prev.length > 1
          ? prev.filter((x) => x !== item)
          : prev
        : [...prev, item]
    );
  };

  return (
    <ScanSessionRunner
      intent="genealogy"
      entryMode="tree"
      returnRoute={ROUTES.genealogy.tree}
      genealogyFocus={focus}
      treeForExport={tree}
      initialDemo={isDemo}
      onResetInput={() => {
        const fresh = createInitialTree();
        setTree(fresh);
        try {
          window.localStorage.removeItem(GENEALOGY_TREE_STORAGE_KEY);
        } catch {
          // Ignore
        }
      }}
      renderInput={({ startScan }) => (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              href={ROUTES.genealogy.landing}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-[#172B4D]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {locale === "ru"
                  ? "О генеалогическом дереве"
                  : locale === "uk"
                    ? "Про родинне дерево"
                    : "About genealogy"}
              </span>
            </Link>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B8873B]/35 bg-[#FDF8EE] px-3 py-1 text-[11px] font-bold text-[#8A6120]">
              <Trees className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {locale === "ru"
                  ? "Конструктор дерева • до 4 поколений"
                  : locale === "uk"
                    ? "Конструктор дерева • до 4 поколінь"
                    : "Family Tree Builder • Up to 4 generations"}
              </span>
            </span>
          </div>

          <section className="mx-auto max-w-3xl text-center">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#172B4D] sm:text-3xl">
              {ob.genealogySetup.title}
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
              {ob.genealogySetup.subtitle}
            </p>
          </section>

          {/* Optional research focus chips */}
          <fieldset className="mx-auto max-w-3xl space-y-2 rounded-2xl border border-stone-200 bg-white/85 p-4 shadow-2xs">
            <legend className="inline-flex items-center gap-1.5 px-1 text-xs font-bold text-[#172B4D]">
              <BookOpen
                className="h-3.5 w-3.5 text-[#B8873B]"
                aria-hidden="true"
              />
              <span>
                {locale === "ru"
                  ? "Что особенно интересно узнать (необязательно):"
                  : locale === "uk"
                    ? "Що особливо цікаво дізнатися (необов'язково):"
                    : "Research focus (optional):"}
              </span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {FOCUS_OPTIONS.map((key) => {
                const active = focus.includes(key);
                const label = ob.genealogySetup.focusOptions[key];
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleFocus(key)}
                    className={`min-h-9 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "border-[#172B4D] bg-[#172B4D] text-white"
                        : "border-stone-200 bg-[#F8F7F4] text-slate-700 hover:border-[#B8873B]"
                    }`}
                  >
                    {label ?? key}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <RootsTreeBuilder
            locale={locale}
            tree={tree}
            onChange={handleTreeChange}
            onSubmitSearch={() => startScan(tree, "tree")}
          />
        </div>
      )}
    />
  );
}
