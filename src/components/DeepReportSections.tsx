"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpenCheck,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Clock,
  Crown,
  ExternalLink,
  FileCheck2,
  FileSearch2,
  Landmark,
  Loader2,
  MailCheck,
  MessageSquareText,
  Printer,
  RefreshCw,
  Scale,
  Sparkles,
} from "lucide-react";
import { trackEvent } from "@/lib/analytics/track";
import { COUNTRY_META } from "@/lib/i18n/translations";
import { TREE_TRANSLATIONS } from "@/lib/i18n/treeTranslations";
import { sanitizeExternalUrl } from "@/lib/security/urlSafety";
import type {
  DeepArchiveAddon,
  DeepResearchJobState,
  DocumentReadiness,
  FullDossierAddon,
  HypothesisVerdict,
  PaidReportTier,
  ReportTier,
} from "@/lib/tree/treeTypes";
import type { ConfidenceLevel, Locale } from "@/lib/types";

const READINESS_STYLES: Record<DocumentReadiness, string> = {
  ready: "border-[#2A6F4E]/40 bg-[#EEF7F2] text-[#1E4F38]",
  needs_apostille_or_reissue:
    "border-[#B8873B]/40 bg-[#FDF8EE] text-[#7A541C]",
  needs_verification: "border-stone-300 bg-[#F8F7F4] text-slate-700",
};

const VERDICT_STYLES: Record<HypothesisVerdict, string> = {
  plausible: "border-[#2A6F4E]/40 bg-[#EEF7F2] text-[#1E4F38]",
  needs_archive_check: "border-[#B8873B]/40 bg-[#FDF8EE] text-[#7A541C]",
  conflict_detected: "border-rose-300 bg-rose-50 text-rose-800",
};

interface DeepReportSectionsProps {
  locale: Locale;
  tier: ReportTier;
  gapAnalysis?: string;
  recommendedDeepActions?: string[];
  deepJob: DeepResearchJobState;
  deepArchiveAddon: DeepArchiveAddon | null;
  fullDossierAddon: FullDossierAddon | null;
  hideFreeUpsell?: boolean;
  onOpenUpgrade: (preferredTier: PaidReportTier) => void;
  onRetryDeepResearch: () => void;
}

const CHANCE_STYLES: Record<ConfidenceLevel, string> = {
  high: "border-[#2A6F4E]/40 bg-[#EEF7F2] text-[#1E4F38]",
  medium: "border-[#B8873B]/40 bg-[#FDF8EE] text-[#7A541C]",
  low: "border-stone-300 bg-[#F8F7F4] text-slate-600",
};

export function DeepReportSections({
  locale,
  tier,
  gapAnalysis,
  recommendedDeepActions = [],
  deepJob,
  deepArchiveAddon,
  fullDossierAddon,
  hideFreeUpsell = false,
  onOpenUpgrade,
  onRetryDeepResearch,
}: DeepReportSectionsProps) {
  const dr = TREE_TRANSLATIONS[locale].deepReport;
  const openSourceBtn = TREE_TRANSLATIONS[locale].results.openSourceBtn;
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const ctaAnchorRef = useRef<HTMLDivElement | null>(null);
  const floatingBtnRef = useRef<HTMLButtonElement | null>(null);
  const [floatingState, setFloatingState] = useState<{
    tier: ReportTier;
    reached: boolean;
    inlineVisible: boolean;
  }>({
    tier,
    reached: false,
    inlineVisible: true,
  });

  const isJobActive =
    deepJob.status === "queued" || deepJob.status === "running";
  const isJobFailed = deepJob.status === "failed";

  const nextUpgradeTier: PaidReportTier | null =
    !isJobActive && tier === "basic" && !hideFreeUpsell
      ? "deep_archive"
      : !isJobActive && tier === "deep_archive" && !fullDossierAddon
        ? "full_dossier"
        : null;

  useEffect(() => {
    if (!nextUpgradeTier) return;
    const targetEl = ctaAnchorRef.current;
    if (!targetEl) return;

    let rafId: number | null = null;

    const evaluatePosition = () => {
      const rect = targetEl.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const isVisible = rect.bottom > 0 && rect.top < vh;
      const reachedOrPassed = rect.top <= vh;
      setFloatingState((prev) => {
        const nextReached =
          (prev.tier === tier && prev.reached) || reachedOrPassed;
        if (
          prev.tier === tier &&
          prev.reached === nextReached &&
          prev.inlineVisible === isVisible
        ) {
          return prev;
        }
        return {
          tier,
          reached: nextReached,
          inlineVisible: isVisible,
        };
      });
    };

    const scheduleEval = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        evaluatePosition();
      });
    };

    let observer: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(scheduleEval, { threshold: [0, 0.1] });
      observer.observe(targetEl);
    }

    window.addEventListener("scroll", scheduleEval, { passive: true });
    window.addEventListener("resize", scheduleEval, { passive: true });
    scheduleEval();

    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", scheduleEval);
      window.removeEventListener("resize", scheduleEval);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [nextUpgradeTier, tier]);

  const showFloatingUpgrade =
    nextUpgradeTier !== null &&
    floatingState.tier === tier &&
    floatingState.reached &&
    !floatingState.inlineVisible;

  useEffect(() => {
    if (
      !showFloatingUpgrade &&
      floatingBtnRef.current &&
      document.activeElement === floatingBtnRef.current
    ) {
      floatingBtnRef.current.blur();
    }
  }, [showFloatingUpgrade]);

  const handleCopyLetter = async (id: string, body: string, country: string) => {
    try {
      await navigator.clipboard.writeText(body);
      setCopiedId(id);
      trackEvent("archive_letter_copied", { locale, country });
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2200);
    } catch {
      // Fallback noop if clipboard blocked
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Live Background Deep Research Progress Banner */}
      {isJobActive && (
        <div className="rounded-2xl border border-[#172B4D]/25 bg-gradient-to-br from-[#F8F7F4] to-[#FDF8EE] p-5 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#172B4D] text-white">
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#172B4D] sm:text-base">
                  {dr.jobRunningTitle}
                </h3>
                <span className="font-mono text-xs font-bold text-[#8A6120]">
                  {deepJob.progress}%
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {deepJob.stageLabel || dr.jobRunningSub}
              </p>
              <progress
                value={deepJob.progress}
                max={100}
                className="roots-progress mt-3 h-2 w-full"
              />
              <p className="mt-2 text-[11px] text-slate-500">
                {dr.jobRunningSub}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Retry Banner if Failed */}
      {isJobFailed && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4">
          <div className="flex items-center gap-2.5 text-rose-800">
            <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="text-xs font-semibold sm:text-sm">
              {dr.jobFailedTitle}
            </span>
          </div>
          <button
            type="button"
            onClick={onRetryDeepResearch}
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-700 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-rose-800"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{dr.retryBtn}</span>
          </button>
        </div>
      )}

      {/* 2. €10 TIER OUTPUT: Deep Archive Investigation + Personalized Letters */}
      {deepArchiveAddon && (
        <section className="space-y-5 rounded-2xl border border-[#B8873B]/40 bg-white p-5 shadow-md shadow-stone-900/5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-4">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B8873B]/40 bg-[#FDF8EE] px-2.5 py-0.5 text-[11px] font-bold text-[#8A6120]">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                {dr.deepArchiveTitle}
              </span>
              <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
                {deepArchiveAddon.summary}
              </p>
            </div>
            <span className="rounded-lg border border-stone-200 bg-[#F8F7F4] px-2.5 py-1 text-[11px] font-medium text-slate-500">
              {dr.engineLabel}:{" "}
              <strong className="text-[#172B4D]">
                {deepArchiveAddon.engineUsed}
              </strong>
            </span>
          </div>

          {/* User Uploaded Documents & Family Hypotheses Analysis */}
          {deepArchiveAddon.userContextAnalysis &&
            (deepArchiveAddon.userContextAnalysis.documents.length > 0 ||
              deepArchiveAddon.userContextAnalysis.hypothesisChecks.length >
                0) && (
              <div className="space-y-4 rounded-2xl border border-[#2A6F4E]/30 bg-[#EEF7F2]/40 p-4 sm:p-5">
                <h4 className="flex items-center gap-2 text-sm font-bold text-[#172B4D] sm:text-base">
                  <FileSearch2
                    className="h-4 w-4 text-[#2A6F4E]"
                    aria-hidden="true"
                  />
                  <span>{dr.userContextTitle}</span>
                </h4>

                {deepArchiveAddon.userContextAnalysis.documents.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="text-xs font-bold text-[#172B4D]">
                      {dr.documentsReviewedTitle}
                    </div>
                    <div className="grid gap-3 md:grid-cols-2">
                      {deepArchiveAddon.userContextAnalysis.documents.map(
                        (doc, idx) => (
                          <div
                            key={`${doc.fileName}-${idx}`}
                            className="rounded-xl border border-stone-200 bg-white p-4 shadow-2xs"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="truncate text-xs font-bold text-[#172B4D]">
                                  {doc.documentType}
                                </div>
                                <div className="truncate font-mono text-[10px] text-slate-400">
                                  {doc.fileName}
                                </div>
                              </div>
                              <span
                                className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold ${READINESS_STYLES[doc.legalReadiness]}`}
                              >
                                {dr.readinessLabels[doc.legalReadiness]}
                              </span>
                            </div>

                            {(doc.detectedPlace ||
                              doc.detectedYear ||
                              doc.detectedNationality ||
                              doc.archiveOrActRef) && (
                              <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px]">
                                {doc.detectedPlace && (
                                  <span className="rounded bg-[#F8F7F4] px-2 py-0.5 text-slate-700">
                                    📍 {doc.detectedPlace}
                                  </span>
                                )}
                                {doc.detectedYear && (
                                  <span className="rounded bg-[#F8F7F4] px-2 py-0.5 font-mono text-slate-700">
                                    📅 {doc.detectedYear}
                                  </span>
                                )}
                                {doc.detectedNationality && (
                                  <span className="rounded bg-[#FDF8EE] px-2 py-0.5 font-semibold text-[#7A541C]">
                                    {doc.detectedNationality}
                                  </span>
                                )}
                                {doc.archiveOrActRef && (
                                  <span className="rounded bg-[#F8F7F4] px-2 py-0.5 font-mono text-slate-600">
                                    {doc.archiveOrActRef}
                                  </span>
                                )}
                              </div>
                            )}

                            {doc.extractedFacts.length > 0 && (
                              <ul className="mt-2.5 space-y-1">
                                {doc.extractedFacts.map((fact) => (
                                  <li
                                    key={fact}
                                    className="flex items-start gap-1.5 text-xs text-slate-700"
                                  >
                                    <CheckCircle2
                                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2A6F4E]"
                                      aria-hidden="true"
                                    />
                                    <span>{fact}</span>
                                  </li>
                                ))}
                              </ul>
                            )}

                            {doc.assessment && (
                              <p className="mt-2.5 border-t border-stone-100 pt-2 text-xs leading-relaxed text-slate-600">
                                {doc.assessment}
                              </p>
                            )}
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}

                {deepArchiveAddon.userContextAnalysis.hypothesisChecks.length >
                  0 && (
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#172B4D]">
                      <MessageSquareText
                        className="h-3.5 w-3.5 text-[#2A6F4E]"
                        aria-hidden="true"
                      />
                      <span>{dr.hypothesesCheckedTitle}</span>
                    </div>
                    <div className="space-y-2">
                      {deepArchiveAddon.userContextAnalysis.hypothesisChecks.map(
                        (hc, idx) => (
                          <div
                            key={`${hc.hypothesis}-${idx}`}
                            className="rounded-xl border border-stone-200 bg-white p-3.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-bold text-[#172B4D]">
                                “{hc.hypothesis}”
                              </span>
                              <span
                                className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${VERDICT_STYLES[hc.verdict]}`}
                              >
                                {dr.verdictLabels[hc.verdict]}
                              </span>
                            </div>
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                              {hc.explanation}
                            </p>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

          {/* Town Histories & Metric Book Locations */}
          {deepArchiveAddon.townHistories.length > 0 && (
            <div className="space-y-3">
              <h4 className="flex items-center gap-2 text-sm font-bold text-[#172B4D] sm:text-base">
                <Landmark className="h-4 w-4 text-[#B8873B]" aria-hidden="true" />
                <span>{dr.townHistoriesTitle}</span>
              </h4>
              <div className="grid gap-3 md:grid-cols-2">
                {deepArchiveAddon.townHistories.map((th, idx) => (
                  <div
                    key={`${th.town}-${idx}`}
                    className="rounded-xl border border-stone-200 bg-[#F8F7F4] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="text-sm font-bold text-[#172B4D]">
                        {th.town}
                      </span>
                      <span className="text-xs font-medium text-[#2A6F4E]">
                        {th.ancestorName}
                      </span>
                    </div>
                    {th.historicalNames && (
                      <p className="mt-1 font-mono text-[11px] text-slate-500">
                        {th.historicalNames}
                      </p>
                    )}
                    <p className="mt-2 text-xs font-semibold text-[#172B4D]">
                      {th.archiveInstitution}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {th.recordsStatus}
                    </p>
                    {(() => {
                      const safeHref = sanitizeExternalUrl(th.citationUrl);
                      if (!safeHref) return null;
                      return (
                        <a
                          href={safeHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#172B4D] hover:underline"
                        >
                          <span>{openSourceBtn}</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      );
                    })()}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Deep Archival Findings */}
          {deepArchiveAddon.deepFindings.length > 0 && (
            <div className="space-y-3">
              <h4 className="flex items-center gap-2 text-sm font-bold text-[#172B4D] sm:text-base">
                <BookOpenCheck
                  className="h-4 w-4 text-[#2A6F4E]"
                  aria-hidden="true"
                />
                <span>{dr.deepFindingsTitle}</span>
              </h4>
              <div className="grid gap-3 md:grid-cols-2">
                {deepArchiveAddon.deepFindings.map((df) => {
                  const meta = COUNTRY_META[df.country];
                  return (
                    <div
                      key={df.id}
                      className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-4 shadow-2xs"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${meta.accent}`}
                          >
                            {meta.flag} {meta.names[locale]}
                          </span>
                          <span className="rounded bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                            {df.category}
                          </span>
                        </div>
                        <h5 className="mt-2 text-sm font-bold text-[#172B4D]">
                          {df.title}
                        </h5>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          {df.summary}
                        </p>
                      </div>

                      <div className="mt-3 space-y-2 border-t border-stone-100 pt-2.5">
                        <p className="text-xs text-[#1E4F38]">
                          <strong>{dr.actionLabel}: </strong>
                          {df.actionItem}
                        </p>
                        {(() => {
                          const safeHref = sanitizeExternalUrl(df.sourceUrl);
                          if (!safeHref) return null;
                          return (
                            <a
                              href={safeHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#172B4D] hover:underline"
                            >
                              <span>{openSourceBtn}</span>
                              <ExternalLink
                                className="h-3 w-3"
                                aria-hidden="true"
                              />
                            </a>
                          );
                        })()}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Personalized Ready-to-Send Archive Letters */}
          {deepArchiveAddon.personalizedLetters.length > 0 && (
            <div className="space-y-3">
              <div>
                <h4 className="flex items-center gap-2 text-sm font-bold text-[#172B4D] sm:text-base">
                  <MailCheck
                    className="h-4 w-4 text-[#172B4D]"
                    aria-hidden="true"
                  />
                  <span>{dr.lettersTitle}</span>
                </h4>
                <p className="mt-0.5 text-xs text-slate-600">{dr.lettersSub}</p>
              </div>

              <div className="space-y-3">
                {deepArchiveAddon.personalizedLetters.map((letter) => {
                  const meta = COUNTRY_META[letter.country];
                  const isCopied = copiedId === letter.id;
                  return (
                    <div
                      key={letter.id}
                      className="rounded-xl border border-stone-200 bg-[#F8F7F4] p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${meta.accent}`}
                            >
                              {meta.flag} {letter.languageLabel}
                            </span>
                            <span className="text-xs text-slate-500">
                              {letter.targetAuthority}
                            </span>
                          </div>
                          <h5 className="mt-1.5 text-sm font-bold text-[#172B4D]">
                            {letter.title}
                          </h5>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            handleCopyLetter(
                              letter.id,
                              letter.body,
                              letter.country
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#172B4D] transition hover:border-[#172B4D] hover:bg-[#172B4D] hover:text-white"
                        >
                          {isCopied ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#2A6F4E]" />
                              <span>{dr.copiedBtn}</span>
                            </>
                          ) : (
                            <>
                              <ClipboardCopy className="h-3.5 w-3.5" />
                              <span>{dr.copyLetterBtn}</span>
                            </>
                          )}
                        </button>
                      </div>

                      <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap rounded-lg border border-stone-200 bg-white p-3.5 font-mono text-[11px] leading-relaxed text-slate-700">
                        {letter.body}
                      </pre>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* 3. €20 TIER OUTPUT: Full Citizenship Dossier (Legal Audit + 6–12 Month Roadmap) */}
      {fullDossierAddon && (
        <section className="space-y-5 rounded-2xl border-2 border-[#172B4D]/25 bg-white p-5 shadow-lg shadow-stone-900/5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-200 pb-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#172B4D] px-3 py-0.5 text-[11px] font-bold text-white">
                  <Crown className="h-3 w-3 text-[#E4B865]" aria-hidden="true" />
                  {dr.dossierTitle}
                </span>
                <span className="rounded-lg border border-stone-200 bg-[#F8F7F4] px-2.5 py-0.5 text-[11px] text-slate-500">
                  {fullDossierAddon.engineUsed}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-700 sm:text-sm">
                {fullDossierAddon.legalVerdictSummary}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                trackEvent("dossier_print_clicked", { locale });
                window.print();
              }}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#172B4D]/25 bg-[#F8F7F4] px-3.5 py-2 text-xs font-bold text-[#172B4D] transition hover:bg-[#172B4D] hover:text-white print:hidden"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{dr.printPdfBtn}</span>
            </button>
          </div>

          {/* Citizenship & Repatriation Legal Audits */}
          {fullDossierAddon.pathwayAudits.length > 0 && (
            <div className="space-y-3">
              <h4 className="flex items-center gap-2 text-sm font-bold text-[#172B4D] sm:text-base">
                <Scale className="h-4 w-4 text-[#2A6F4E]" aria-hidden="true" />
                <span>{dr.pathwayAuditsTitle}</span>
              </h4>
              <div className="grid gap-4 md:grid-cols-2">
                {fullDossierAddon.pathwayAudits.map((pa, idx) => {
                  const meta = COUNTRY_META[pa.country];
                  return (
                    <div
                      key={`${pa.country}-${idx}`}
                      className="rounded-2xl border border-stone-200 bg-[#F8F7F4] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.accent}`}
                        >
                          {meta.flag} {meta.names[locale]}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${CHANCE_STYLES[pa.estimatedChance]}`}
                        >
                          {dr.chanceLabel[pa.estimatedChance]}
                        </span>
                      </div>

                      <h5 className="mt-2.5 text-sm font-bold text-[#172B4D]">
                        {pa.programName}
                      </h5>
                      {pa.legalBasis && (
                        <p className="mt-0.5 font-mono text-[11px] text-[#7A541C]">
                          {pa.legalBasis}
                        </p>
                      )}

                      <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                        <div className="rounded-lg bg-white p-2 border border-stone-200">
                          <div className="font-semibold text-slate-500">
                            {dr.languageLabel}
                          </div>
                          <div className="mt-0.5 text-[#172B4D]">
                            {pa.languageRequirement}
                          </div>
                        </div>
                        <div className="rounded-lg bg-white p-2 border border-stone-200">
                          <div className="font-semibold text-slate-500">
                            {dr.timelineLabel}
                          </div>
                          <div className="mt-0.5 font-mono text-[#172B4D]">
                            {pa.estimatedTimeline}
                          </div>
                        </div>
                      </div>

                      {pa.requiredDocumentChain.length > 0 && (
                        <div className="mt-3">
                          <div className="text-[11px] font-bold text-[#172B4D]">
                            {dr.documentsLabel}
                          </div>
                          <ul className="mt-1 space-y-1">
                            {pa.requiredDocumentChain.map((doc) => (
                              <li
                                key={doc}
                                className="flex items-start gap-1.5 text-xs text-slate-700"
                              >
                                <CheckCircle2
                                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2A6F4E]"
                                  aria-hidden="true"
                                />
                                <span>{doc}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {pa.keyBlockers.length > 0 && (
                        <div className="mt-3 rounded-lg border border-amber-200/80 bg-amber-50/70 p-2.5">
                          <div className="text-[11px] font-bold text-amber-900">
                            {dr.blockersLabel}
                          </div>
                          <ul className="mt-1 space-y-1">
                            {pa.keyBlockers.map((blocker) => (
                              <li
                                key={blocker}
                                className="text-[11px] leading-snug text-amber-900/90"
                              >
                                • {blocker}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step-by-Step 6–12 Month Roadmap */}
          {fullDossierAddon.roadmapSteps.length > 0 && (
            <div className="space-y-3">
              <h4 className="flex items-center gap-2 text-sm font-bold text-[#172B4D] sm:text-base">
                <FileCheck2
                  className="h-4 w-4 text-[#172B4D]"
                  aria-hidden="true"
                />
                <span>{dr.roadmapTitle}</span>
              </h4>

              <ol className="space-y-2.5">
                {fullDossierAddon.roadmapSteps.map((step, idx) => (
                  <li
                    key={`${step.phase}-${idx}`}
                    className="flex items-start gap-3 rounded-xl border border-stone-200 bg-[#F8F7F4] p-3.5"
                  >
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        step.priority === "critical"
                          ? "bg-[#172B4D] text-white"
                          : "border border-stone-300 bg-white text-[#172B4D]"
                      }`}
                    >
                      {idx + 1}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-[#172B4D] sm:text-sm">
                          {step.title}
                        </span>
                        {step.timeframe && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-2 py-0.5 font-mono text-[10px] text-slate-600">
                            <Clock className="h-2.5 w-2.5" aria-hidden="true" />
                            {step.timeframe}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {step.details}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Expert Warnings */}
          {fullDossierAddon.expertWarnings.length > 0 && (
            <div className="rounded-xl border border-[#B8873B]/40 bg-[#FDF8EE] p-4">
              <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#8A6120]">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                <span>{dr.warningsTitle}</span>
              </h4>
              <ul className="mt-2 space-y-1.5">
                {fullDossierAddon.expertWarnings.map((w) => (
                  <li key={w} className="text-xs leading-relaxed text-[#7A541C]">
                    • {w}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Verified Citations */}
          {fullDossierAddon.citations.length > 0 && (
            <div className="border-t border-stone-200 pt-3">
              <div className="text-xs font-bold text-[#172B4D]">
                {dr.citationsTitle}
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {fullDossierAddon.citations.map((c) => {
                  const safeHref = sanitizeExternalUrl(c.url);
                  if (!safeHref) return null;
                  return (
                    <a
                      key={safeHref}
                      href={safeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-[#F8F7F4] px-2.5 py-1 text-[11px] font-medium text-[#172B4D] transition hover:border-[#172B4D]"
                    >
                      <span className="max-w-[220px] truncate">{c.title}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* 4. AI WARM-UP GAP ANALYSIS & €10 / €20 DEEP RESEARCH FUNNEL */}
      {tier === "basic" && !isJobActive && !hideFreeUpsell && (
        <div className="space-y-4 rounded-2xl border border-[#B8873B]/45 bg-gradient-to-br from-[#FDF8EE] via-white to-[#EEF7F2] p-5 shadow-md shadow-stone-900/5 sm:p-6 print:hidden">
          {gapAnalysis && (
            <div className="rounded-xl border border-[#172B4D]/15 bg-white/90 p-4">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#172B4D]/20 bg-[#172B4D]/5 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#172B4D]">
                <AlertTriangle
                  className="h-3 w-3 text-[#B8873B]"
                  aria-hidden="true"
                />
                {dr.gapAnalysisBadge}
              </span>
              <h3 className="mt-2 text-sm font-bold text-[#172B4D] sm:text-base">
                {dr.gapAnalysisTitle}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
                {gapAnalysis}
              </p>

              {recommendedDeepActions.length > 0 && (
                <div className="mt-3 border-t border-stone-200 pt-3">
                  <div className="text-[11px] font-bold text-[#172B4D]">
                    {dr.recommendedNextTitle}
                  </div>
                  <ul className="mt-1.5 space-y-1.5">
                    {recommendedDeepActions.map((act) => (
                      <li
                        key={act}
                        className="flex items-start gap-2 text-xs leading-snug text-slate-700"
                      >
                        <CheckCircle2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2A6F4E]"
                          aria-hidden="true"
                        />
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B8873B]/40 bg-white px-3 py-0.5 text-[11px] font-bold tracking-wider text-[#8A6120]">
              <Sparkles className="h-3 w-3 text-[#B8873B]" aria-hidden="true" />
              {dr.upsellAfterBasicBadge}
            </span>

            <h3 className="mt-2 text-lg font-extrabold text-[#172B4D] sm:text-xl">
              {dr.upsellAfterBasicTitle}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
              {dr.upsellAfterBasicSub}
            </p>
          </div>

          <div ref={ctaAnchorRef} className="grid gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onOpenUpgrade("deep_archive")}
              className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-[#B8873B] bg-white px-4 py-3.5 text-xs font-bold text-[#172B4D] shadow-xs transition hover:bg-[#FDF8EE] sm:text-sm"
            >
              <Sparkles
                className="h-4 w-4 text-[#B8873B]"
                aria-hidden="true"
              />
              <span>{dr.upsellToDeepBtn}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onOpenUpgrade("full_dossier")}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-4 py-3.5 text-xs font-bold text-white shadow-md shadow-[#172B4D]/15 transition hover:bg-[#1E3A68] sm:text-sm"
            >
              <Crown className="h-4 w-4 text-[#E4B865]" aria-hidden="true" />
              <span>{dr.upsellToDossierBtn}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {tier === "deep_archive" && !isJobActive && !fullDossierAddon && (
        <div
          ref={ctaAnchorRef}
          className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#172B4D]/25 bg-[#F8F7F4] p-5 sm:flex-row sm:items-center print:hidden"
        >
          <div>
            <h3 className="text-base font-bold text-[#172B4D]">
              {dr.upsellAfterDeepTitle}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {dr.upsellAfterDeepSub}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenUpgrade("full_dossier")}
            className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-5 py-3 text-xs font-bold text-white shadow-md transition hover:bg-[#1E3A68] sm:w-auto sm:text-sm"
          >
            <Crown className="h-4 w-4 text-[#E4B865]" aria-hidden="true" />
            <span>{dr.upsellDeepToDossierBtn}</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Floating Bottom Upgrade Bar: sticks once user scrolls to/past the inline CTA */}
      {nextUpgradeTier && (
        <div
          aria-hidden={!showFloatingUpgrade}
          className={`floating-upgrade-dock safe-bottom-bar fixed inset-x-0 bottom-0 z-30 border-t border-stone-200/90 bg-[#F8F7F4]/95 pt-2.5 shadow-[0_-8px_30px_rgba(23,43,77,0.12)] backdrop-blur-md md:inset-x-auto md:bottom-5 md:left-1/2 md:w-[min(calc(100%-2rem),42rem)] md:-translate-x-1/2 md:rounded-2xl md:border md:border-[#172B4D]/20 md:bg-white/95 md:px-4 md:py-3 md:shadow-2xl md:shadow-[#172B4D]/15 print:hidden ${
            showFloatingUpgrade
              ? "translate-y-0 opacity-100 pointer-events-auto"
              : "translate-y-6 opacity-0 pointer-events-none"
          }`}
        >
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
            <div className="hidden min-w-0 md:block">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#172B4D]">
                {nextUpgradeTier === "deep_archive" ? (
                  <Sparkles
                    className="h-3.5 w-3.5 shrink-0 text-[#B8873B]"
                    aria-hidden="true"
                  />
                ) : (
                  <Crown
                    className="h-3.5 w-3.5 shrink-0 text-[#B8873B]"
                    aria-hidden="true"
                  />
                )}
                <span className="truncate">
                  {nextUpgradeTier === "deep_archive"
                    ? locale === "ru"
                      ? "Откройте все находки, архивы и готовые письма"
                      : locale === "uk"
                        ? "Відкрийте всі знахідки, архіви та готові листи"
                        : "Unlock all leads, archive fonds & ready letters"
                    : locale === "ru"
                      ? "Углублённый поиск, правовой аудит 2026 и маршрут подачи в PDF"
                      : locale === "uk"
                        ? "Поглиблений пошук, правовий аудит 2026 і маршрут подачі у PDF"
                        : "Deeper multi-stage search, 2026 legal audit & PDF roadmap"}
                </span>
              </div>
              <p className="mt-0.5 truncate text-[11px] text-slate-500">
                {nextUpgradeTier === "deep_archive"
                  ? locale === "ru"
                    ? "Разовая оплата • без подписок"
                    : locale === "uk"
                      ? "Разова оплата • без підписок"
                      : "One-time payment • no subscriptions"
                  : locale === "ru"
                    ? "Доплата только разницы (+€10) • PDF-досье"
                    : locale === "uk"
                      ? "Доплата лише різниці (+€10) • PDF-досьє"
                      : "Pay only the €10 difference • printable PDF"}
              </p>
            </div>

            <button
              ref={floatingBtnRef}
              type="button"
              tabIndex={showFloatingUpgrade ? 0 : -1}
              onClick={() => onOpenUpgrade(nextUpgradeTier)}
              className="flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-5 py-3 text-xs font-bold text-white shadow-md shadow-[#172B4D]/20 transition hover:bg-[#1E3A68] sm:text-sm md:w-auto md:py-2.5"
            >
              {nextUpgradeTier === "deep_archive" ? (
                <Sparkles
                  className="h-4 w-4 shrink-0 text-[#E4B865]"
                  aria-hidden="true"
                />
              ) : (
                <Crown
                  className="h-4 w-4 shrink-0 text-[#E4B865]"
                  aria-hidden="true"
                />
              )}
              <span>
                {nextUpgradeTier === "deep_archive"
                  ? dr.upsellToDeepBtn
                  : dr.upsellDeepToDossierBtn}
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
