"use client";

import {
  Archive,
  CheckCircle2,
  GitBranch,
  Lock,
  LockOpen,
  MapPin,
  Pencil,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { COUNTRY_META } from "@/lib/i18n/translations";
import { TREE_TRANSLATIONS } from "@/lib/i18n/treeTranslations";
import type { MockScanResult } from "@/lib/tree/treeTypes";
import type { Locale } from "@/lib/types";

interface RootsResultsViewProps {
  locale: Locale;
  result: MockScanResult;
  unlocked: boolean;
  onOpenUnlock: () => void;
  onEditTree: () => void;
  onResetTree: () => void;
}

export function RootsResultsView({
  locale,
  result,
  unlocked,
  onOpenUnlock,
  onEditTree,
  onResetTree,
}: RootsResultsViewProps) {
  const t = TREE_TRANSLATIONS[locale].results;

  const countriesReadable = result.matchedCountries
    .map((c) => COUNTRY_META[c].names[locale])
    .join(", ");

  return (
    <section className="space-y-6">
      {/* Free Unblurred Discovery Summary */}
      <div className="rounded-2xl border border-emerald-500/35 bg-slate-950/90 p-5 shadow-2xl sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-xs font-bold tracking-wider text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" />
            {t.foundBadge}
          </span>
          <span className="text-xs text-slate-400">
            {t.analyzedSummary(
              result.enteredPeopleCount,
              result.generationsFilled
            )}
          </span>
        </div>

        <h2 className="text-xl font-extrabold text-white sm:text-2xl">
          {t.foundTitle}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
          {t.foundSubtitle(countriesReadable)}
        </p>

        {/* Country Flag Pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          {result.matchedCountries.map((code) => {
            const meta = COUNTRY_META[code];
            return (
              <span
                key={code}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold sm:text-sm ${meta.accent}`}
              >
                <span>{meta.flag}</span>
                <span>{meta.names[locale]}</span>
              </span>
            );
          })}
        </div>

        {/* Summary Counters */}
        <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-2.5 text-center sm:p-4">
            <div className="text-xl font-bold text-emerald-400 sm:text-2xl">
              {result.totalRelatives}
            </div>
            <div className="mt-0.5 text-[11px] leading-tight text-slate-400 sm:text-xs">
              {t.statRelatives}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-2.5 text-center sm:p-4">
            <div className="text-xl font-bold text-cyan-400 sm:text-2xl">
              {result.totalRecords}
            </div>
            <div className="mt-0.5 text-[11px] leading-tight text-slate-400 sm:text-xs">
              {t.statRecords}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-2.5 text-center sm:p-4">
            <div className="text-xl font-bold text-amber-400 sm:text-2xl">
              {result.matchedCountries.length}
            </div>
            <div className="mt-0.5 text-[11px] leading-tight text-slate-400 sm:text-xs">
              {t.statCountries}
            </div>
          </div>
        </div>
      </div>

      {/* LOCKED STATE: Blurred Cards Behind Normal-Flow Unlock Card (never clips on mobile) */}
      {!unlocked && (
        <div className="relative flex min-h-[280px] items-center justify-center overflow-hidden rounded-2xl border border-amber-500/40 bg-slate-950/90 p-4 shadow-2xl sm:p-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 grid select-none gap-3 overflow-hidden p-4 opacity-55 blur-[6px] sm:p-5 md:grid-cols-2"
          >
            {result.matches.map((match) => {
              const meta = COUNTRY_META[match.country];
              return (
                <div
                  key={match.id}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-4"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">
                      {meta.flag} {meta.names[locale]}
                    </span>
                    <span className="font-mono text-cyan-300">{match.era}</span>
                  </div>
                  <div className="mt-2 font-mono text-sm font-bold text-white">
                    {match.maskedName}
                  </div>
                  <div className="mt-2 h-3 w-5/6 rounded bg-slate-800" />
                  <div className="mt-1.5 h-3 w-2/3 rounded bg-slate-800" />
                  <div className="mt-3 h-3 w-1/2 rounded bg-slate-800" />
                </div>
              );
            })}
          </div>

          <div className="relative z-10 my-1 w-full max-w-md rounded-2xl border border-emerald-500/45 bg-slate-950/95 p-5 text-center shadow-2xl backdrop-blur-sm sm:p-6">
            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-amber-500/40 bg-amber-500/15 text-amber-300">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
              {t.lockedBadge}
            </span>
            <h3 className="mt-1.5 text-lg font-bold text-white sm:text-xl">
              {t.lockedTitle}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
              {t.lockedSubtitle}
            </p>

            <button
              type="button"
              onClick={onOpenUnlock}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-5 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:brightness-110"
            >
              <LockOpen className="h-4 w-4" aria-hidden="true" />
              <span>{t.unlockCta}</span>
            </button>
          </div>
        </div>
      )}

      {/* UNLOCKED STATE: Full Sample Discovery Cards */}
      {unlocked && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/50 bg-emerald-500/10 px-5 py-3.5">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
            <div>
              <p className="text-sm font-bold text-emerald-200">
                {t.unlockedBannerTitle}
              </p>
              <p className="text-xs text-emerald-300/80">
                {t.unlockedBannerSub}
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {result.matches.map((match) => {
              const meta = COUNTRY_META[match.country];
              return (
                <article
                  key={match.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-950/90 p-5 shadow-lg"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.accent}`}
                      >
                        {meta.flag} {meta.names[locale]}
                      </span>
                      <span className="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-xs text-cyan-300">
                        {match.era}
                      </span>
                    </div>

                    <h3 className="mt-3 text-base font-bold text-white">
                      {match.relativeName}
                    </h3>
                    <p className="text-xs font-medium text-emerald-300">
                      {match.relationLabel[locale]}
                    </p>

                    <div className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-300">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>{match.city[locale]}</span>
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-slate-300 sm:text-sm">
                      {match.summary[locale]}
                    </p>
                  </div>

                  <div className="mt-4 space-y-2 border-t border-slate-800/80 pt-3 text-xs">
                    <div className="flex items-start gap-2 text-slate-300">
                      <GitBranch className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      <span>
                        <strong className="text-slate-200">
                          {t.linkedAncestorLabel}:{" "}
                        </strong>
                        {match.linkedAncestorName}
                      </span>
                    </div>

                    <div className="flex items-start gap-2 text-slate-400">
                      <Archive className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" />
                      <span>
                        <strong className="text-slate-300">
                          {t.archiveSourceLabel}:{" "}
                        </strong>
                        {match.archiveSource}
                      </span>
                    </div>

                    {match.citizenshipHint && (
                      <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200">
                        <strong className="font-semibold">
                          {t.heritageHintLabel}:{" "}
                        </strong>
                        {match.citizenshipHint[locale]}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Footer Actions */}
      <div className="flex flex-col items-stretch justify-center gap-2.5 pt-2 sm:flex-row sm:items-center sm:gap-3">
        <button
          type="button"
          onClick={onEditTree}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/60 hover:text-white sm:w-auto sm:py-2.5 sm:text-sm"
        >
          <Pencil className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          <span>{t.editTreeBtn}</span>
        </button>

        <button
          type="button"
          onClick={onResetTree}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-xs font-semibold text-slate-400 transition hover:border-slate-700 hover:text-slate-200 sm:w-auto sm:py-2.5 sm:text-sm"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>{t.newTreeBtn}</span>
        </button>
      </div>

      {/* Sticky mobile bottom Unlock CTA when locked */}
      {!unlocked && (
        <div className="safe-bottom-bar fixed inset-x-0 bottom-0 z-20 border-t border-amber-500/30 bg-[#060913]/95 pt-2.5 backdrop-blur-md md:hidden">
          <button
            type="button"
            onClick={onOpenUnlock}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-5 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:brightness-110"
          >
            <LockOpen className="h-4 w-4" aria-hidden="true" />
            <span>{t.unlockCta}</span>
          </button>
        </div>
      )}
    </section>
  );
}
