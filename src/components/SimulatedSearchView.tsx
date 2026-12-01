"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Radar } from "lucide-react";
import { TREE_TRANSLATIONS } from "@/lib/i18n/treeTranslations";
import type { Locale } from "@/lib/types";

interface SimulatedSearchViewProps {
  locale: Locale;
  surnames: string[];
  isLoading: boolean;
}

export function SimulatedSearchView({
  locale,
  surnames,
  isLoading,
}: SimulatedSearchViewProps) {
  const t = TREE_TRANSLATIONS[locale].search;
  const [liveProgress, setLiveProgress] = useState(14);
  const [liveStepIndex, setLiveStepIndex] = useState(0);

  useEffect(() => {
    if (!isLoading) return;

    const startTime = Date.now();
    // Asymptotically advances up to 92% over ~15s while real APIs + Gemini Flash execute
    const intervalId = window.setInterval(() => {
      const elapsedSec = (Date.now() - startTime) / 1000;
      const eased = Math.min(
        92,
        Math.round(14 + 78 * (1 - Math.exp(-elapsedSec / 6.5)))
      );
      setLiveProgress(eased);

      if (eased < 32) setLiveStepIndex(0);
      else if (eased < 56) setLiveStepIndex(1);
      else if (eased < 78) setLiveStepIndex(2);
      else setLiveStepIndex(3);
    }, 220);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [isLoading]);

  const progress = isLoading ? liveProgress : 100;
  const stepIndex = isLoading ? liveStepIndex : 3;

  return (
    <section className="mx-auto max-w-xl rounded-2xl border border-stone-200 bg-white p-5 text-center shadow-xl shadow-stone-900/5 sm:p-8">
      <div className="relative mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-[#172B4D]/25 bg-[#172B4D]/5 text-[#172B4D]">
        <span
          aria-hidden="true"
          className="radar-ping-ring pointer-events-none absolute inset-0 rounded-full border border-[#172B4D]/35"
        />
        <Radar className="h-7 w-7" aria-hidden="true" />
      </div>

      <h2 className="text-xl font-bold text-[#172B4D] sm:text-2xl">{t.title}</h2>
      <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
        {t.subtitle}
      </p>

      {surnames.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
          <span className="text-xs text-slate-500">{t.checkingSurnames}</span>
          {surnames.map((surname) => (
            <span
              key={surname}
              className="rounded-full border border-[#B8873B]/35 bg-[#FDF8EE] px-2.5 py-0.5 font-mono text-xs font-medium text-[#7A541C]"
            >
              {surname}
            </span>
          ))}
        </div>
      )}

      <div className="mt-6 space-y-2">
        <div className="flex items-start justify-between gap-2 text-xs font-mono font-semibold text-[#172B4D]">
          <span role="status" aria-live="polite" className="min-w-0 text-left">
            {t.steps[stepIndex]}
          </span>
          <span className="shrink-0">{progress}%</span>
        </div>
        <progress
          value={progress}
          max={100}
          aria-label={t.title}
          className="roots-progress h-2.5 w-full"
        />
      </div>

      <ul className="mt-5 space-y-2 rounded-xl border border-stone-200 bg-[#F8F7F4] p-4 text-left">
        {t.steps.map((label, idx) => {
          const isDone = idx < stepIndex || progress === 100;
          const isCurrent = idx === stepIndex && progress < 100;
          return (
            <li
              key={label}
              className={`flex items-center gap-2.5 text-xs transition-colors sm:text-sm ${
                isDone
                  ? "font-medium text-[#2A6F4E]"
                  : isCurrent
                    ? "font-semibold text-[#172B4D]"
                    : "text-slate-400"
              }`}
            >
              {isCurrent ? (
                <Loader2
                  className="h-4 w-4 shrink-0 animate-spin text-[#B8873B]"
                  aria-hidden="true"
                />
              ) : (
                <CheckCircle2
                  className={`h-4 w-4 shrink-0 ${
                    isDone ? "text-[#2A6F4E]" : "text-stone-300"
                  }`}
                  aria-hidden="true"
                />
              )}
              <span>{label}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
