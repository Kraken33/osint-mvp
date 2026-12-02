"use client";

import { useState } from "react";
import {
  Archive,
  Building2,
  Check,
  CheckCircle2,
  Compass,
  ExternalLink,
  FileText,
  GitBranch,
  Globe2,
  Link2,
  Lock,
  LockOpen,
  MapPin,
  Pencil,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { DeepReportSections } from "@/components/DeepReportSections";
import { trackEvent } from "@/lib/analytics/track";
import { COUNTRY_META } from "@/lib/i18n/translations";
import { TREE_TRANSLATIONS } from "@/lib/i18n/treeTranslations";
import { sanitizeExternalUrl } from "@/lib/security/urlSafety";
import type {
  DeepArchiveAddon,
  DeepResearchJobState,
  FullDossierAddon,
  LeadMatchStrength,
  PaidReportTier,
  ReportTier,
  TreeScanFullReport,
  TreeScanTeaser,
} from "@/lib/tree/treeTypes";
import type { Locale } from "@/lib/types";

interface RootsResultsViewProps {
  locale: Locale;
  scanId?: string;
  tier: ReportTier;
  teaser: TreeScanTeaser;
  fullReport: TreeScanFullReport | null;
  deepJob: DeepResearchJobState;
  deepArchiveAddon: DeepArchiveAddon | null;
  fullDossierAddon: FullDossierAddon | null;
  unlocked: boolean;
  onOpenUnlock: (preferredTier?: PaidReportTier) => void;
  onRetryDeepResearch: () => void;
  onEditTree: () => void;
  onResetTree: () => void;
}

const STRENGTH_BADGE_STYLES: Record<LeadMatchStrength, string> = {
  exact_lead: "border-[#2A6F4E]/40 bg-[#EEF7F2] text-[#1E4F38]",
  branch_lead: "border-[#B8873B]/40 bg-[#FDF8EE] text-[#7A541C]",
  archive_record: "border-stone-300 bg-[#F8F7F4] text-slate-700",
};

export function RootsResultsView({
  locale,
  scanId,
  tier,
  teaser,
  fullReport,
  deepJob,
  deepArchiveAddon,
  fullDossierAddon,
  unlocked,
  onOpenUnlock,
  onRetryDeepResearch,
  onEditTree,
  onResetTree,
}: RootsResultsViewProps) {
  const t = TREE_TRANSLATIONS[locale].results;
  const dr = TREE_TRANSLATIONS[locale].deepReport;
  const pricingTiers = TREE_TRANSLATIONS[locale].pricing.tiers;
  const [linkCopied, setLinkCopied] = useState(false);

  const handleCopyReportLink = async () => {
    if (!scanId) return;
    try {
      const shareUrl = `${window.location.origin}/report/${scanId}`;
      await navigator.clipboard.writeText(shareUrl);
      setLinkCopied(true);
      trackEvent("report_link_copied", { locale, scanId, tier });
      window.setTimeout(() => setLinkCopied(false), 2200);
    } catch {
      // Clipboard blocked
    }
  };
  const hasFindings =
    teaser.totalLeads > 0 ||
    teaser.borderMatchesCount > 0 ||
    (fullReport?.archiveGuides.length ?? 0) > 0;

  const countriesReadable = teaser.matchedCountries
    .map((c) => COUNTRY_META[c].names[locale])
    .join(", ");

  return (
    <section className="space-y-6">
      {/* Free Unblurred Real Discovery Summary */}
      <div className="rounded-2xl border border-[#2A6F4E]/30 bg-white p-5 shadow-lg shadow-stone-900/5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2A6F4E]/30 bg-[#EEF7F2] px-3 py-1 text-xs font-bold tracking-wider text-[#2A6F4E]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {hasFindings ? t.foundBadge : t.noLeadsBadge}
            </span>
            {teaser.usedAiSynthesis && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#172B4D]/20 bg-[#172B4D]/5 px-2.5 py-1 text-[11px] font-semibold text-[#172B4D]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#2A6F4E]" aria-hidden="true" />
                {t.aiVerifiedBadge}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500">
              {t.analyzedSummary(
                teaser.enteredPeopleCount,
                teaser.generationsFilled
              )}
            </span>
            {scanId && (
              <button
                type="button"
                onClick={handleCopyReportLink}
                className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-[#F8F7F4] px-2.5 py-1 text-[11px] font-semibold text-[#172B4D] transition hover:border-[#172B4D] hover:bg-white print:hidden"
              >
                {linkCopied ? (
                  <>
                    <Check
                      className="h-3 w-3 text-[#2A6F4E]"
                      aria-hidden="true"
                    />
                    <span>
                      {locale === "ru"
                        ? "Ссылка скопирована"
                        : locale === "uk"
                          ? "Посилання скопійовано"
                          : "Link copied"}
                    </span>
                  </>
                ) : (
                  <>
                    <Link2 className="h-3 w-3" aria-hidden="true" />
                    <span>
                      {locale === "ru"
                        ? "Ссылка на отчёт"
                        : locale === "uk"
                          ? "Посилання на звіт"
                          : "Saved report link"}
                    </span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        <h2 className="text-xl font-extrabold text-[#172B4D] sm:text-2xl">
          {hasFindings ? t.foundTitle : t.noLeadsTitle}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          {hasFindings && countriesReadable
            ? t.foundSubtitle(countriesReadable)
            : t.noLeadsSubtitle}
        </p>

        {/* Country Flag Pills */}
        {teaser.matchedCountries.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {teaser.matchedCountries.map((code) => {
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
        )}

        {/* Free Historical Border Preview Pills */}
        {teaser.borderFindingsPreview.length > 0 && (
          <div className="mt-4 space-y-2 rounded-xl border border-stone-200 bg-[#F8F7F4] p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#172B4D]">
              <Globe2 className="h-3.5 w-3.5 text-[#2A6F4E]" aria-hidden="true" />
              <span>{t.bordersSectionTitle}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {teaser.borderFindingsPreview.map((b, idx) => {
                const meta = COUNTRY_META[b.country];
                return (
                  <span
                    key={`${b.country}-${b.era}-${idx}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs text-slate-700"
                  >
                    <span>{meta.flag}</span>
                    <strong className="text-[#172B4D]">{b.borderName}</strong>
                    <span className="font-mono text-[11px] text-slate-500">
                      ({b.era})
                    </span>
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {/* Summary Counters */}
        <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
          <div className="rounded-xl border border-stone-200 bg-[#F8F7F4] p-2.5 text-center sm:p-4">
            <div className="text-xl font-bold text-[#2A6F4E] sm:text-2xl">
              {teaser.totalLeads}
            </div>
            <div className="mt-0.5 text-[11px] leading-tight text-slate-500 sm:text-xs">
              {t.statRelatives}
            </div>
          </div>
          <div className="rounded-xl border border-stone-200 bg-[#F8F7F4] p-2.5 text-center sm:p-4">
            <div className="text-xl font-bold text-[#172B4D] sm:text-2xl">
              {teaser.totalSourcesChecked}
            </div>
            <div className="mt-0.5 text-[11px] leading-tight text-slate-500 sm:text-xs">
              {t.statRecords}
            </div>
          </div>
          <div className="rounded-xl border border-stone-200 bg-[#F8F7F4] p-2.5 text-center sm:p-4">
            <div className="text-xl font-bold text-[#B8873B] sm:text-2xl">
              {teaser.matchedCountries.length}
            </div>
            <div className="mt-0.5 text-[11px] leading-tight text-slate-500 sm:text-xs">
              {t.statCountries}
            </div>
          </div>
        </div>
      </div>

      {/* LOCKED STATE: Blurred Real Redacted Cards Behind Unlock CTA */}
      {!unlocked && hasFindings && (
        <div className="relative flex min-h-[290px] items-center justify-center overflow-hidden rounded-2xl border border-[#B8873B]/35 bg-[#F8F7F4] p-4 shadow-lg shadow-stone-900/5 sm:p-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 grid select-none gap-3 overflow-hidden p-4 opacity-70 blur-[6px] sm:p-5 md:grid-cols-2"
          >
            {teaser.lockedLeads.slice(0, 4).map((lead) => {
              const meta = COUNTRY_META[lead.country];
              return (
                <div
                  key={lead.id}
                  className="rounded-xl border border-stone-200 bg-white p-4"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#172B4D]">
                      {meta.flag} {meta.names[locale]}
                    </span>
                    <span className="font-mono text-slate-500">{lead.era}</span>
                  </div>
                  <div className="mt-2 font-mono text-sm font-bold text-[#172B4D]">
                    {lead.maskedTitle}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-400">
                    {lead.sourceName}
                  </div>
                  <div className="mt-2.5 h-3 w-5/6 rounded bg-stone-200" />
                  <div className="mt-1.5 h-3 w-2/3 rounded bg-stone-200" />
                </div>
              );
            })}
          </div>

          <div className="relative z-10 my-1 w-full max-w-md rounded-2xl border border-stone-200 bg-white/95 p-5 text-center shadow-xl backdrop-blur-sm sm:p-6">
            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-[#B8873B]/35 bg-[#FDF8EE] text-[#8A6120]">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#8A6120]">
              {t.lockedBadge}
            </span>
            <h3 className="mt-1.5 text-lg font-bold text-[#172B4D] sm:text-xl">
              {t.lockedTitle}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
              {t.lockedSubtitle}
            </p>

            {/* Quick 3-tier anchor strip (€0 / €5 / €15) */}
            <div className="mt-4 grid grid-cols-3 gap-1.5 text-center">
              <button
                type="button"
                onClick={() => onOpenUnlock("basic")}
                className="rounded-xl border border-stone-200 bg-[#F8F7F4] p-2 transition hover:border-[#172B4D]"
              >
                <div className="text-sm font-extrabold text-[#172B4D]">€0</div>
                <div className="truncate text-[10px] font-medium text-slate-500">
                  {pricingTiers.basic.name}
                </div>
              </button>
              <button
                type="button"
                onClick={() => onOpenUnlock("deep_archive")}
                className="rounded-xl border border-[#B8873B]/60 bg-[#FDF8EE] p-2 transition hover:border-[#172B4D]"
              >
                <div className="text-sm font-extrabold text-[#8A6120]">€5</div>
                <div className="truncate text-[10px] font-semibold text-[#8A6120]">
                  {pricingTiers.deep_archive.name}
                </div>
              </button>
              <button
                type="button"
                onClick={() => onOpenUnlock("full_dossier")}
                className="rounded-xl border border-[#172B4D]/30 bg-[#172B4D]/5 p-2 transition hover:border-[#172B4D]"
              >
                <div className="text-sm font-extrabold text-[#172B4D]">€15</div>
                <div className="truncate text-[10px] font-semibold text-[#172B4D]">
                  {pricingTiers.full_dossier.name}
                </div>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onOpenUnlock("deep_archive")}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-[#172B4D]/15 transition hover:bg-[#1E3A68]"
            >
              <LockOpen className="h-4 w-4" aria-hidden="true" />
              <span>{t.unlockCta}</span>
            </button>
          </div>
        </div>
      )}

      {/* UNLOCKED STATE: Full Live-Researched Report */}
      {unlocked && fullReport && (
        <div className="space-y-6">
          <div className="flex items-start gap-3 rounded-2xl border border-[#2A6F4E]/30 bg-[#EEF7F2] px-5 py-4">
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-[#2A6F4E]"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p className="text-sm font-bold text-[#1E4F38]">
                {t.unlockedBannerTitle}
              </p>
              <p className="text-xs leading-relaxed text-[#2A6F4E]">
                {fullReport.executiveSummary || t.unlockedBannerSub}
              </p>
            </div>
          </div>

          {/* Deep Research Progress / €10 & €20 Reports / AI Warm-Up Upsell */}
          <DeepReportSections
            locale={locale}
            tier={tier}
            gapAnalysis={fullReport.gapAnalysis}
            recommendedDeepActions={fullReport.recommendedDeepActions}
            deepJob={deepJob}
            deepArchiveAddon={deepArchiveAddon}
            fullDossierAddon={fullDossierAddon}
            onOpenUpgrade={(pref) => onOpenUnlock(pref)}
            onRetryDeepResearch={onRetryDeepResearch}
          />

          {/* 1. Real Archive & Genealogy Leads */}
          {fullReport.leads.length > 0 && (
            <div className="space-y-3">
              <h3 className="flex items-center gap-2 text-base font-bold text-[#172B4D] sm:text-lg">
                <Archive className="h-4 w-4 text-[#2A6F4E]" aria-hidden="true" />
                <span>{t.leadsSectionTitle}</span>
              </h3>

              <div className="grid gap-4 md:grid-cols-2">
                {fullReport.leads.map((lead) => {
                  const meta = COUNTRY_META[lead.country];
                  return (
                    <article
                      key={lead.id}
                      className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.accent}`}
                            >
                              {meta.flag} {meta.names[locale]}
                            </span>
                            <span
                              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${STRENGTH_BADGE_STYLES[lead.matchStrength]}`}
                            >
                              {t.matchStrengthLabels[lead.matchStrength]}
                            </span>
                          </div>
                          <span className="rounded-md border border-stone-200 bg-[#F8F7F4] px-2 py-0.5 font-mono text-xs font-medium text-[#172B4D]">
                            {lead.era}
                          </span>
                        </div>

                        <h4 className="mt-3 text-base font-bold text-[#172B4D]">
                          {lead.title}
                        </h4>
                        <p className="mt-0.5 text-xs font-semibold text-[#2A6F4E]">
                          {lead.relationNote}
                        </p>

                        <div className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-600">
                          <MapPin
                            className="h-3.5 w-3.5 shrink-0 text-slate-400"
                            aria-hidden="true"
                          />
                          <span>{lead.location}</span>
                        </div>

                        <p className="mt-3 text-xs leading-relaxed text-slate-600 sm:text-sm">
                          {lead.summary}
                        </p>
                      </div>

                      <div className="mt-4 space-y-2 border-t border-stone-200 pt-3 text-xs">
                        <div className="flex items-start gap-2 text-slate-600">
                          <GitBranch
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2A6F4E]"
                            aria-hidden="true"
                          />
                          <span>
                            <strong className="text-[#172B4D]">
                              {t.linkedAncestorLabel}:{" "}
                            </strong>
                            {lead.linkedAncestorName}
                          </span>
                        </div>

                        {lead.nationality && (
                          <div className="flex items-start gap-2 text-slate-600">
                            <Sparkles
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B8873B]"
                              aria-hidden="true"
                            />
                            <span>
                              <strong className="text-[#172B4D]">
                                {t.nationalityLabel}:{" "}
                              </strong>
                              {lead.nationality}
                            </span>
                          </div>
                        )}

                        {lead.archiveRef && (
                          <div className="flex items-start gap-2 text-slate-600">
                            <FileText
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#172B4D]"
                              aria-hidden="true"
                            />
                            <span>
                              <strong className="text-[#172B4D]">
                                {t.archiveRefLabel}:{" "}
                              </strong>
                              <span className="font-mono text-[11px]">
                                {lead.archiveRef}
                              </span>
                            </span>
                          </div>
                        )}

                        <div className="flex items-start gap-2 text-slate-600">
                          <Archive
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#172B4D]"
                            aria-hidden="true"
                          />
                          <span>
                            <strong className="text-[#172B4D]">
                              {t.archiveSourceLabel}:{" "}
                            </strong>
                            {lead.sourceName}
                          </span>
                        </div>

                        {lead.citizenshipHint && (
                          <div className="rounded-lg border border-[#B8873B]/35 bg-[#FDF8EE] px-3 py-2 text-[11px] text-[#7A541C]">
                            <strong className="font-semibold">
                              {t.heritageHintLabel}:{" "}
                            </strong>
                            {lead.citizenshipHint}
                          </div>
                        )}

                        {(() => {
                          const safeHref = sanitizeExternalUrl(lead.sourceUrl);
                          if (!safeHref) return null;
                          return (
                            <a
                              href={safeHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() =>
                                trackEvent("free_source_clicked", {
                                  locale,
                                  scanId,
                                  tier,
                                  country: lead.country,
                                  sourceName: lead.sourceName,
                                })
                              }
                              className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#172B4D]/20 bg-[#F8F7F4] px-3 py-2 text-xs font-semibold text-[#172B4D] transition hover:border-[#172B4D] hover:bg-[#172B4D] hover:text-white"
                            >
                              <span>{t.openSourceBtn}</span>
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          );
                        })()}
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Remaining locked leads preview on Free tier (beyond the 2 free verified samples) */}
              {teaser.lockedLeads.length > fullReport.leads.length && (
                <div className="rounded-2xl border border-dashed border-[#B8873B]/50 bg-[#FDF8EE]/50 p-4 sm:p-5 print:hidden">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#172B4D] sm:text-sm">
                      <Lock
                        className="h-4 w-4 text-[#B8873B]"
                        aria-hidden="true"
                      />
                      <span>
                        {locale === "ru"
                          ? `Ещё ${teaser.lockedLeads.length - fullReport.leads.length} найденных архивных записей скрыто в бесплатном превью`
                          : locale === "uk"
                            ? `Ще ${teaser.lockedLeads.length - fullReport.leads.length} знайдених архівних записів приховано у безкоштовному прев'ю`
                            : `${teaser.lockedLeads.length - fullReport.leads.length} more verified archive leads hidden in free preview`}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenUnlock("deep_archive")}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#172B4D] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#1E3A68]"
                    >
                      <LockOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{dr.upsellToDeepBtn}</span>
                    </button>
                  </div>

                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {teaser.lockedLeads
                      .slice(fullReport.leads.length)
                      .map((locked) => {
                        const meta = COUNTRY_META[locked.country];
                        return (
                          <div
                            key={locked.id}
                            className="rounded-xl border border-stone-200 bg-white/85 p-3 opacity-85"
                          >
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="font-semibold text-[#172B4D]">
                                {meta.flag} {meta.names[locale]}
                              </span>
                              <span className="font-mono text-slate-500">
                                {locked.era}
                              </span>
                            </div>
                            <div className="mt-1.5 select-none font-mono text-xs font-bold text-[#172B4D] blur-[3px]">
                              {locked.maskedTitle}
                            </div>
                            <div className="mt-1 text-[11px] text-slate-500">
                              {locked.sourceName}
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 2. Detailed Historical Border Findings */}
          {fullReport.borderFindings.length > 0 && (
            <div className="space-y-3">
              <h3 className="flex items-center gap-2 text-base font-bold text-[#172B4D] sm:text-lg">
                <Globe2 className="h-4 w-4 text-[#2A6F4E]" aria-hidden="true" />
                <span>{t.bordersSectionTitle}</span>
              </h3>

              <div className="grid gap-3 md:grid-cols-2">
                {fullReport.borderFindings.map((bf) => {
                  const meta = COUNTRY_META[bf.country];
                  return (
                    <div
                      key={bf.id}
                      className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.accent}`}
                        >
                          {meta.flag} {bf.borderName}
                        </span>
                        <span className="font-mono text-xs text-slate-500">
                          {bf.era}
                        </span>
                      </div>
                      <p className="mt-2 text-xs font-semibold text-[#172B4D]">
                        {bf.ancestorName} — {bf.birthPlace}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        {bf.legalNote}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Where to Request Official Records (Unlocked in €10/€20, Locked Teaser in Free) */}
          {fullReport.archiveGuides.length > 0 ? (
            <div className="space-y-3">
              <h3 className="flex items-center gap-2 text-base font-bold text-[#172B4D] sm:text-lg">
                <Building2 className="h-4 w-4 text-[#B8873B]" aria-hidden="true" />
                <span>{t.archivesSectionTitle}</span>
              </h3>

              <div className="grid gap-3 md:grid-cols-2">
                {fullReport.archiveGuides.map((guide) => {
                  const meta = COUNTRY_META[guide.country];
                  return (
                    <div
                      key={guide.id}
                      className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.accent}`}
                          >
                            {meta.flag} {meta.names[locale]}
                          </span>
                          <span className="text-xs text-slate-500">
                            {guide.location}
                          </span>
                        </div>
                        <h4 className="mt-2 text-sm font-bold text-[#172B4D]">
                          {guide.archiveName}
                        </h4>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                          {guide.recordsHeld}
                        </p>
                        {guide.howToSearch && (
                          <p className="mt-2 rounded-lg bg-[#F8F7F4] p-2.5 text-xs text-slate-700">
                            {guide.howToSearch}
                          </p>
                        )}
                      </div>

                      {(() => {
                        const safeHref = sanitizeExternalUrl(guide.url);
                        if (!safeHref) return null;
                        return (
                          <a
                            href={safeHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#172B4D] underline-offset-2 hover:underline"
                          >
                            <span>{t.openSourceBtn}</span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        );
                      })()}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            (teaser.archiveGuidesCount ?? 0) > 0 && (
              <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-dashed border-[#172B4D]/25 bg-[#F8F7F4] p-5 sm:flex-row sm:items-center print:hidden">
                <div className="space-y-1">
                  <h3 className="flex items-center gap-2 text-sm font-bold text-[#172B4D] sm:text-base">
                    <Building2
                      className="h-4 w-4 text-[#B8873B]"
                      aria-hidden="true"
                    />
                    <span>
                      {locale === "ru"
                        ? `${t.archivesSectionTitle} (найдено ${teaser.archiveGuidesCount} архивов)`
                        : locale === "uk"
                          ? `${t.archivesSectionTitle} (знайдено ${teaser.archiveGuidesCount} архівів)`
                          : `${t.archivesSectionTitle} (${teaser.archiveGuidesCount} archives identified)`}
                    </span>
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600">
                    {locale === "ru"
                      ? "Точные названия областных/зарубежных архивов, номера фондов, ссылки и готовые письма-запросы на языке страны откроются в пакете «Расширенный архивный» (€5)."
                      : locale === "uk"
                        ? "Точні назви обласних/закордонних архівів, номери фондів, посилання та готові листи-запити мовою країни відкриються в пакеті «Розширений архівний» (€5)."
                        : "Exact regional/national archive institutions, fond locations, direct links, and ready-to-send inquiry letters unlock in the €5 Deep Archive package."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenUnlock("deep_archive")}
                  className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-[#172B4D] bg-white px-4 py-2.5 text-xs font-bold text-[#172B4D] transition hover:bg-[#172B4D] hover:text-white sm:w-auto"
                >
                  <LockOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{dr.upsellToDeepBtn}</span>
                </button>
              </div>
            )
          )}

          {/* 4. Pre-Filled Deep-Hunt Links for Gated Portals (Unlocked in €10/€20, Teaser in Free) */}
          {fullReport.deepLinks.length > 0 ? (
            <div className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <div>
                <h3 className="flex items-center gap-2 text-base font-bold text-[#172B4D]">
                  <Compass className="h-4 w-4 text-[#2A6F4E]" aria-hidden="true" />
                  <span>{t.deepLinksSectionTitle}</span>
                </h3>
                <p className="mt-1 text-xs text-slate-600">
                  {t.deepLinksSectionSub}
                </p>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {fullReport.deepLinks.map((link) => {
                  const safeHref = sanitizeExternalUrl(link.url);
                  if (!safeHref) return null;
                  return (
                    <a
                      key={link.id}
                      href={safeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackEvent("deep_link_clicked", {
                          locale,
                          scanId,
                          portal: link.portal,
                        })
                      }
                      className="group flex flex-col justify-between rounded-xl border border-stone-200 bg-[#F8F7F4] p-3.5 transition hover:border-[#172B4D] hover:bg-white"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#172B4D]">
                            {link.portal}
                          </span>
                          <ExternalLink
                            className="h-3.5 w-3.5 shrink-0 text-slate-400 transition group-hover:text-[#172B4D]"
                            aria-hidden="true"
                          />
                        </div>
                        <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">
                          {link.description[locale]}
                        </p>
                      </div>
                      <div className="mt-2.5 truncate rounded bg-white px-2 py-1 font-mono text-[11px] text-[#7A541C]">
                        {link.queryUsed}
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-dashed border-[#B8873B]/50 bg-[#FDF8EE]/60 p-5 sm:flex-row sm:items-center print:hidden">
              <div className="space-y-1">
                <h3 className="flex items-center gap-2 text-sm font-bold text-[#172B4D] sm:text-base">
                  <Lock className="h-4 w-4 text-[#B8873B]" aria-hidden="true" />
                  <span>{dr.lockedDeepLinksTitle}</span>
                </h3>
                <p className="text-xs leading-relaxed text-slate-600">
                  {dr.lockedDeepLinksSub}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenUnlock("deep_archive")}
                className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#1E3A68] sm:w-auto"
              >
                <LockOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{dr.upsellToDeepBtn}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Footer Actions */}
      <div className="flex flex-col items-stretch justify-center gap-2.5 pt-2 sm:flex-row sm:items-center sm:gap-3">
        <button
          type="button"
          onClick={onEditTree}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-3 text-xs font-semibold text-[#172B4D] shadow-2xs transition hover:border-[#172B4D] hover:bg-stone-50 sm:w-auto sm:py-2.5 sm:text-sm"
        >
          <Pencil className="h-4 w-4 text-[#B8873B]" aria-hidden="true" />
          <span>{t.editTreeBtn}</span>
        </button>

        <button
          type="button"
          onClick={onResetTree}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-stone-200 bg-[#F8F7F4] px-4 py-3 text-xs font-semibold text-slate-600 transition hover:border-stone-300 hover:text-[#172B4D] sm:w-auto sm:py-2.5 sm:text-sm"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>{t.newTreeBtn}</span>
        </button>
      </div>

      {/* Sticky mobile bottom Unlock CTA when locked */}
      {!unlocked && hasFindings && (
        <div className="safe-bottom-bar fixed inset-x-0 bottom-0 z-20 border-t border-stone-200 bg-[#F8F7F4]/95 pt-2.5 backdrop-blur-md md:hidden">
          <button
            type="button"
            onClick={() => onOpenUnlock("deep_archive")}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#1E3A68]"
          >
            <LockOpen className="h-4 w-4" aria-hidden="true" />
            <span>{t.unlockCta}</span>
          </button>
        </div>
      )}
    </section>
  );
}
