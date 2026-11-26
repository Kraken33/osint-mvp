"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Radar } from "lucide-react";
import { TREE_TRANSLATIONS } from "@/lib/i18n/treeTranslations";
import type { Locale } from "@/lib/types";

interface SimulatedSearchViewProps {
  locale: Locale;
  surnames: string[];
  onComplete: () => void;
}

export function SimulatedSearchView({
  locale,
  surnames,
  onComplete,
}: SimulatedSearchViewProps) {
  const t = TREE_TRANSLATIONS[locale].search;
  const [progress, setProgress] = useState(12);
  const [stepIndex, setStepIndex] = useState(0);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const startTime = Date.now();
    const totalMs = 3600;

    const intervalId = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      const ratio = Math.min(1, elapsed / totalMs);
      const nextProgress = Math.min(100, Math.round(12 + ratio * 88));
      const nextStep = Math.min(3, Math.floor(ratio * 4));

      setProgress(nextProgress);
      setStepIndex(nextStep);

      if (ratio >= 1) {
        window.clearInterval(intervalId);
        window.setTimeout(() => {
          onCompleteRef.current();
        }, 260);
      }
    }, 120);

    return () => {
      window.clearInterval(intervalId);
    };
  }, []);

  return (
    <section className="mx-auto max-w-xl rounded-2xl border border-emerald-500/30 bg-slate-950/90 p-5 text-center shadow-2xl shadow-black/60 backdrop-blur-md sm:p-8">
      <div className="relative mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-500/15 text-emerald-400">
        <span
          aria-hidden="true"
          className="radar-ping-ring pointer-events-none absolute inset-0 rounded-full border border-emerald-400/50"
        />
        <Radar className="h-7 w-7" aria-hidden="true" />
      </div>

      <h2 className="text-xl font-bold text-white sm:text-2xl">{t.title}</h2>
      <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
        {t.subtitle}
      </p>

      {surnames.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
          <span className="text-xs text-slate-400">{t.checkingSurnames}</span>
          {surnames.map((surname) => (
            <span
              key={surname}
              className="rounded-full border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-xs font-medium text-cyan-200"
            >
              {surname}
            </span>
          ))}
        </div>
      )}

      <div className="mt-6 space-y-2">
        <div className="flex items-start justify-between gap-2 text-xs font-mono text-emerald-300">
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

      <ul className="mt-5 space-y-2 rounded-xl border border-slate-800/80 bg-slate-900/60 p-4 text-left">
        {t.steps.map((label, idx) => {
          const isDone = idx < stepIndex || progress === 100;
          const isCurrent = idx === stepIndex && progress < 100;
          return (
            <li
              key={label}
              className={`flex items-center gap-2.5 text-xs transition-colors sm:text-sm ${
                isDone
                  ? "text-emerald-300"
                  : isCurrent
                    ? "font-semibold text-white"
                    : "text-slate-500"
              }`}
            >
              <CheckCircle2
                className={`h-4 w-4 shrink-0 ${
                  isDone
                    ? "text-emerald-400"
                    : isCurrent
                      ? "text-cyan-400"
                      : "text-slate-700"
                }`}
              />
              <span>{label}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
