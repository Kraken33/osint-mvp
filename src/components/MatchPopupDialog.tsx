"use client";

import { useId } from "react";
import { LockOpen, Radar, Sparkles, X } from "lucide-react";
import { NativeDialog } from "@/components/NativeDialog";
import { COUNTRY_META, TRANSLATIONS } from "@/lib/i18n/translations";
import type { Locale, ScanApiResponse } from "@/lib/types";

interface MatchPopupDialogProps {
  open: boolean;
  locale: Locale;
  scan: ScanApiResponse;
  onClose: () => void;
  onProceedToUnlock: () => void;
}

export function MatchPopupDialog({
  open,
  locale,
  scan,
  onClose,
  onProceedToUnlock,
}: MatchPopupDialogProps) {
  const titleId = useId();
  const t = TRANSLATIONS[locale];
  const { teaser } = scan;

  return (
    <NativeDialog
      open={open}
      onClose={onClose}
      ariaLabelledBy={titleId}
      maxWidthClass="max-w-lg"
    >
      <div className="relative overflow-hidden rounded-2xl p-6">
        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-emerald-500/15 blur-2xl" />

        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-xs font-bold tracking-wider text-emerald-300">
            <Radar className="h-3.5 w-3.5 animate-pulse" />
            {t.matchPopupBadge}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeLabel}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h1 id={titleId} className="text-xl font-bold text-white sm:text-2xl">
          {t.matchPopupTitle}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          {t.matchPopupSubtitle}
        </p>

        {/* Unblurred Real Signal Badges */}
        <div className="mt-4 flex flex-wrap gap-2">
          {teaser.matchedCountries.map((c) => {
            const meta = COUNTRY_META[c.country];
            return (
              <span
                key={c.country}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${meta.accent}`}
              >
                <span>{meta.flag}</span>
                <span>{meta.names[locale]}</span>
              </span>
            );
          })}
        </div>

        {/* Live Evidence Counters */}
        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-slate-800 bg-slate-900/90 p-3 text-center">
          <div>
            <div className="text-lg font-bold text-emerald-400">
              {teaser.borders.length}
            </div>
            <div className="text-[11px] text-slate-400">1918–1940</div>
          </div>
          <div>
            <div className="text-lg font-bold text-cyan-400">
              {teaser.openListCount}
            </div>
            <div className="text-[11px] text-slate-400">OpenList</div>
          </div>
          <div>
            <div className="text-lg font-bold text-amber-400">
              {teaser.pathwayCount}
            </div>
            <div className="text-[11px] text-slate-400">Pathways</div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            autoFocus
            onClick={onProceedToUnlock}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:brightness-110"
          >
            <LockOpen className="h-4 w-4" />
            <span>{t.matchPopupUnlockBtn}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-xs font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            <span>{t.matchPopupPreviewBtn}</span>
          </button>
        </div>
      </div>
    </NativeDialog>
  );
}
