"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileText,
  Globe2,
  Lock,
  LockOpen,
  Share2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { COUNTRY_META, TRANSLATIONS } from "@/lib/i18n/translations";
import type { Locale, ScanApiResponse } from "@/lib/types";

// Load Leaflet map strictly on the client inside a 'use client' component (Next 16 safe)
const HistoricalMap = dynamic(() => import("@/components/HistoricalMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-80 items-center justify-center rounded-2xl border border-slate-800 bg-slate-950 text-xs text-slate-400">
      Loading 1918–1940 Border Map...
    </div>
  ),
});

interface ResultsDashboardProps {
  locale: Locale;
  scan: ScanApiResponse;
  onOpenUnlock: () => void;
  onOpenShare: () => void;
}

export function ResultsDashboard({
  locale,
  scan,
  onOpenUnlock,
  onOpenShare,
}: ResultsDashboardProps) {
  const t = TRANSLATIONS[locale];
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  // Case 1: Honest Zero-Match State (€0 charged, NO paywall)
  if (!scan.hasInterestingFindings) {
    return (
      <section className="space-y-6">
        <div className="rounded-2xl border border-slate-700/80 bg-slate-950/90 p-6 shadow-xl">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white sm:text-xl">
                {t.noMatchTitle}
              </h2>
              <p className="mt-1 text-sm text-slate-300">{t.noMatchSubtitle}</p>
              <ul className="mt-4 space-y-2 text-xs text-slate-300 sm:text-sm">
                {t.noMatchTips.map((tip) => (
                  <li key={tip} className="flex items-start gap-2">
                    <span className="text-emerald-400">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <HistoricalMap
          locale={locale}
          coordinates={scan.teaser.coordinates}
          borders={scan.teaser.borders}
        />
      </section>
    );
  }

  // Case 2: Interesting Findings Detected (Free Proof + Blurred/Unlocked Dossier)
  const { teaser, redactedPreview, unlocked, fullPayload } = scan;

  return (
    <section className="space-y-6">
      {/* Unlocked Celebration Banner */}
      {unlocked && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/50 bg-emerald-500/10 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
            <div>
              <p className="text-sm font-bold text-emerald-200">
                {t.unlockedBannerTitle}
              </p>
              <p className="text-xs text-emerald-300/80">{t.unlockedBannerSub}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenShare}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/50 bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/30"
          >
            <Share2 className="h-3.5 w-3.5" />
            {t.shareCardBtn}
          </button>
        </div>
      )}

      {/* Free Unblurred Proof Summary + Share Button */}
      <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-5 shadow-xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-base font-bold text-white sm:text-lg">
            <Sparkles className="h-4 w-4 text-amber-400" />
            {t.freeProofTitle}
          </h2>

          <button
            type="button"
            onClick={onOpenShare}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-cyan-500/50 hover:text-cyan-300"
          >
            <Share2 className="h-3.5 w-3.5" />
            {t.shareCardBtn}
          </button>
        </div>

        {/* Matched Countries */}
        <div className="mb-4 flex flex-wrap gap-2">
          {teaser.matchedCountries.map((c) => {
            const meta = COUNTRY_META[c.country];
            return (
              <div
                key={c.country}
                className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${meta.accent}`}
              >
                <span>{meta.flag}</span>
                <span>{meta.names[locale]}</span>
                <span className="rounded-full bg-black/30 px-2 py-0.5 text-[10px]">
                  {t.confidenceLabels[c.confidence]}
                </span>
              </div>
            );
          })}
        </div>

        {/* Metrics Row */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
            <div className="text-xl font-bold text-emerald-400">
              {teaser.openListCount}
            </div>
            <div className="text-xs text-slate-400">{t.openListHits}</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
            <div className="text-xl font-bold text-amber-400">
              {teaser.openListEthnicityCount}
            </div>
            <div className="text-xs text-slate-400">{t.ethnicityMentions}</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
            <div className="text-xl font-bold text-cyan-400">
              {teaser.wikiTreeCount}
            </div>
            <div className="text-xs text-slate-400">{t.wikiTreeHits}</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3">
            <div className="text-xl font-bold text-purple-400">
              {teaser.variantCount}
            </div>
            <div className="text-xs text-slate-400">{t.variantsGenerated}</div>
          </div>
        </div>
      </div>

      {/* Free Unblurred Interactive Historical Border Map */}
      <HistoricalMap
        locale={locale}
        coordinates={teaser.coordinates}
        borders={teaser.borders}
      />

      {/* LOCKED STATE: Server-Redacted Blurred Preview + Paywall Overlay */}
      {!unlocked && redactedPreview && (
        <div className="relative overflow-hidden rounded-2xl border border-amber-500/40 bg-slate-950/90 p-5 shadow-2xl">
          {/* Blurred Server-Redacted Cards Underneath */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none space-y-5 blur-[5px] opacity-65"
          >
            <div className="grid gap-3 md:grid-cols-2">
              {redactedPreview.pathwayHeadlines.map((p, idx) => {
                const meta = COUNTRY_META[p.country];
                return (
                  <div
                    key={`${p.country}-${idx}`}
                    className="rounded-xl border border-slate-800 bg-slate-900 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-white">
                        {meta.flag} {meta.names[locale]} — {p.legalBasis}
                      </span>
                      <span className="text-xs text-emerald-400">
                        {p.checklistItemCount} docs
                      </span>
                    </div>
                    <div className="mt-2 h-3 w-4/5 rounded bg-slate-800" />
                    <div className="mt-1.5 h-3 w-2/3 rounded bg-slate-800" />
                  </div>
                );
              })}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {redactedPreview.maskedRecords.map((rec, idx) => (
                <div
                  key={`${rec.maskedTitle}-${idx}`}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-3.5"
                >
                  <div className="flex items-center justify-between text-xs text-cyan-300">
                    <span>{rec.source}</span>
                    <span>{rec.yearHint ?? "19xx"}</span>
                  </div>
                  <div className="mt-1 font-mono text-sm font-semibold text-white">
                    {rec.maskedTitle}
                  </div>
                  <div className="mt-2 h-2.5 w-3/4 rounded bg-slate-800" />
                </div>
              ))}
            </div>
          </div>

          {/* Crisp Centered Unlock Overlay */}
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[2px]">
            <div className="w-full max-w-md rounded-2xl border border-emerald-500/40 bg-slate-950/95 p-6 text-center shadow-2xl">
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-amber-500/40 bg-amber-500/15 text-amber-300">
                <Lock className="h-5 w-5" />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
                {t.lockedOverlayBadge}
              </span>
              <h3 className="mt-1.5 text-lg font-bold text-white">
                {t.lockedOverlayTitle}
              </h3>
              <p className="mt-1.5 text-xs text-slate-300 sm:text-sm">
                {t.lockedOverlaySub}
              </p>

              <button
                type="button"
                onClick={onOpenUnlock}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:brightness-110"
              >
                <LockOpen className="h-4 w-4" />
                <span>{t.lockedOverlayBtn}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* UNLOCKED STATE: Full Crisp Dossier */}
      {unlocked && fullPayload && (
        <div className="space-y-6">
          {/* 1. Citizenship & Passport Pathways */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-white">{t.pathwaysTitle}</h3>
            <div className="grid gap-4 lg:grid-cols-2">
              {fullPayload.pathways.map((pathway) => {
                const meta = COUNTRY_META[pathway.country];
                return (
                  <article
                    key={pathway.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-950/90 p-5 shadow-lg"
                  >
                    <div>
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.accent}`}
                        >
                          {meta.flag} {meta.names[locale]}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                            {pathway.isPrimaryFocus
                              ? t.primaryFocusTag
                              : t.euBonusTag}
                          </span>
                          <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                            {pathway.score}%
                          </span>
                        </div>
                      </div>

                      <h4 className="text-base font-bold text-white">
                        {pathway.title[locale]}
                      </h4>
                      <p className="mt-0.5 font-mono text-xs text-cyan-300">
                        {pathway.legalBasis}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
                        {pathway.summary[locale]}
                      </p>

                      {pathway.deadline && (
                        <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-2.5 text-xs text-amber-200">
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                          <span>{pathway.deadline[locale]}</span>
                        </div>
                      )}

                      <div className="mt-3 rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-xs">
                        <span className="font-semibold text-slate-200">
                          {t.languageLabel}:{" "}
                        </span>
                        <span className="text-slate-300">
                          {pathway.languageRequirement[locale]}
                        </span>
                      </div>

                      {pathway.blockers[locale].length > 0 && (
                        <div className="mt-3">
                          <p className="text-xs font-semibold text-rose-300">
                            {t.blockersLabel}:
                          </p>
                          <ul className="mt-1 space-y-1 text-xs text-slate-300">
                            {pathway.blockers[locale].map((b) => (
                              <li key={b} className="flex items-start gap-1.5">
                                <span className="text-rose-400">•</span>
                                <span>{b}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="mt-3">
                        <p className="text-xs font-semibold text-emerald-300">
                          {t.docsLabel}:
                        </p>
                        <ul className="mt-1 space-y-1 text-xs text-slate-300">
                          {pathway.requiredDocuments[locale].map((d) => (
                            <li key={d} className="flex items-start gap-1.5">
                              <span className="text-emerald-400">✓</span>
                              <span>{d}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="mt-4 border-t border-slate-800 pt-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
                        {t.nextStepsLabel}
                      </p>
                      <ul className="mt-1 space-y-1 text-xs text-slate-300">
                        {pathway.nextSteps[locale].map((n) => (
                          <li key={n}>→ {n}</li>
                        ))}
                      </ul>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* 2. Live Archive Hits (OpenList & WikiTree) */}
          {(fullPayload.openList.records.length > 0 ||
            fullPayload.wikiTree.length > 0) && (
            <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-5 shadow-lg">
              <h3 className="mb-4 text-lg font-bold text-white">
                {t.liveArchivesTitle}
              </h3>

              {fullPayload.openList.records.length > 0 && (
                <div className="mb-6">
                  <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-emerald-300">
                    {t.openListSection}
                  </h4>
                  <div className="grid gap-3 md:grid-cols-2">
                    {fullPayload.openList.records.map((rec) => (
                      <div
                        key={rec.pageId}
                        className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/90 p-4"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h5 className="text-sm font-bold text-white">
                              {rec.title}
                            </h5>
                            <div className="flex gap-1">
                              {rec.detectedCountries.map((c) => (
                                <span key={c} title={c}>
                                  {COUNTRY_META[c].flag}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="mt-2 space-y-1 text-xs text-slate-300">
                            {rec.nationality && (
                              <p>
                                <span className="font-semibold text-amber-300">
                                  {t.nationalityLabel}:{" "}
                                </span>
                                {rec.nationality}
                              </p>
                            )}
                            {(rec.birthDate || rec.birthPlace) && (
                              <p>
                                <span className="font-semibold text-slate-400">
                                  {t.birthLabel}:{" "}
                                </span>
                                {[rec.birthDate, rec.birthPlace]
                                  .filter(Boolean)
                                  .join(" • ")}
                              </p>
                            )}
                            {rec.sentence && (
                              <p className="line-clamp-2 text-slate-400">
                                {rec.sentence}
                              </p>
                            )}
                          </div>
                        </div>

                        <a
                          href={rec.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:underline"
                        >
                          <span>{t.openRecordBtn}</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {fullPayload.wikiTree.length > 0 && (
                <div>
                  <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-cyan-300">
                    {t.wikiTreeSection}
                  </h4>
                  <div className="grid gap-3 md:grid-cols-3">
                    {fullPayload.wikiTree.map((w) => (
                      <div
                        key={w.wikiId}
                        className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/90 p-3.5"
                      >
                        <div>
                          <h5 className="text-sm font-bold text-white">
                            {w.shortName}
                          </h5>
                          <p className="mt-1 text-xs text-slate-400">
                            {[w.birthDate, w.birthLocation]
                              .filter(Boolean)
                              .join(" • ") || w.wikiId}
                          </p>
                        </div>
                        <a
                          href={w.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-cyan-300 hover:underline"
                        >
                          <span>{t.openRecordBtn}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 3. 1-Click OSINT Deep-Hunt Launchpad */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-5 shadow-lg">
            <h3 className="flex items-center gap-2 text-lg font-bold text-white">
              <Globe2 className="h-5 w-5 text-cyan-400" />
              {t.huntPackTitle}
            </h3>
            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
              {t.huntPackSub}
            </p>

            {/* Phonetic Variants + Daitch-Mokotoff Soundex */}
            <div className="mt-4 flex flex-wrap gap-3">
              {fullPayload.surnameVariants.map((g) => (
                <div
                  key={g.original}
                  className="rounded-xl border border-slate-800 bg-slate-900/80 px-3.5 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">{g.original}</span>
                    <span className="rounded bg-cyan-500/15 px-2 py-0.5 font-mono text-[11px] text-cyan-300">
                      {t.soundexLabel}: {g.dmSoundex}
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {[g.cyrillic, ...g.variants]
                      .filter((v, i, arr) => v && arr.indexOf(v) === i)
                      .map((v) => (
                        <span
                          key={v}
                          className="rounded border border-slate-700 bg-slate-950 px-2 py-0.5 font-mono text-[11px] text-slate-300"
                        >
                          {v}
                        </span>
                      ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {fullPayload.deepLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/90 p-4 transition hover:border-cyan-500/50 hover:bg-slate-900"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-white group-hover:text-cyan-300">
                        {link.portal}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-cyan-300" />
                    </div>
                    <p className="mt-1.5 text-xs text-slate-300">
                      {link.description[locale]}
                    </p>
                  </div>
                  <div className="mt-3 font-mono text-[11px] text-emerald-300">
                    Query: {link.queryUsed}
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* 4. Copyable Archive Request Letters */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-5 shadow-lg">
            <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-white">
              <FileText className="h-5 w-5 text-emerald-400" />
              {t.lettersTitle}
            </h3>

            <div className="grid gap-4 lg:grid-cols-2">
              {fullPayload.archiveLetters.map((letter) => {
                const isCopied = copiedId === letter.id;
                return (
                  <div
                    key={letter.id}
                    className="rounded-xl border border-slate-800 bg-slate-900/80 p-4"
                  >
                    <div className="mb-2 flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-bold text-white">
                          {letter.title[locale]}
                        </h4>
                        <p className="text-xs text-slate-400">
                          {letter.targetAuthority}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(letter.id, letter.body)}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/50 hover:text-emerald-300"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                            <span>{t.copiedBtn}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>{t.copyLetterBtn}</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="max-h-52 overflow-y-auto whitespace-pre-wrap rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-[11px] leading-relaxed text-slate-300">
                      {letter.body}
                    </pre>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
