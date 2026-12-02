"use client";

import { useState } from "react";
import {
  Archive,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Compass,
  Download,
  ExternalLink,
  FileSearch2,
  FileText,
  GitBranch,
  Globe2,
  Link2,
  MapPin,
  Pencil,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
} from "lucide-react";
import { DeepReportSections } from "@/components/DeepReportSections";
import { DeepUpgradeView } from "@/components/DeepUpgradeView";
import {
  GenealogyTimelineSection,
  PathwaysBenefitsSection,
  RootsMapSection,
  SurnameCodeSection,
} from "@/components/FreeValueSections";
import { trackEvent } from "@/lib/analytics/track";
import { ONBOARDING_TRANSLATIONS } from "@/lib/i18n/onboardingTranslations";
import { COUNTRY_META } from "@/lib/i18n/translations";
import { TREE_TRANSLATIONS } from "@/lib/i18n/treeTranslations";
import type {
  LavaCurrency,
  LavaPaymentMethod,
} from "@/lib/payments/lavaClient";
import { sanitizeExternalUrl } from "@/lib/security/urlSafety";
import { downloadTreeAsGedcom } from "@/lib/tree/gedcomExport";
import type {
  DeepArchiveAddon,
  DeepResearchJobState,
  FamilyTreeState,
  FullDossierAddon,
  LeadMatchStrength,
  PaidReportTier,
  ReportTier,
  SourceTrustClass,
  TreeScanFullReport,
  TreeScanTeaser,
  UserIntent,
  UserResearchContextInput,
} from "@/lib/tree/treeTypes";
import type { Locale } from "@/lib/types";

interface RootsResultsViewProps {
  locale: Locale;
  scanId?: string;
  tree?: FamilyTreeState;
  tier: ReportTier;
  teaser: TreeScanTeaser;
  fullReport: TreeScanFullReport | null;
  deepJob: DeepResearchJobState;
  deepArchiveAddon: DeepArchiveAddon | null;
  fullDossierAddon: FullDossierAddon | null;
  unlocked: boolean;
  isUnlocking?: boolean;
  checkoutError?: string | null;
  onOpenUnlock: (preferredTier?: PaidReportTier) => void;
  onConfirmUnlock?: (
    targetTier: PaidReportTier,
    email: string,
    currency: LavaCurrency,
    paymentMethod: LavaPaymentMethod | undefined,
    userContext?: UserResearchContextInput
  ) => void;
  onRetryDeepResearch: () => void;
  onEditTree: () => void;
  onResetTree: () => void;
}

type ResultsScreenMode = "report" | "upgrade";
type FeedbackStep = "ask_found" | "found_yes" | "ask_docs";

const STRENGTH_BADGE_STYLES: Record<LeadMatchStrength, string> = {
  exact_lead: "border-[#2A6F4E]/40 bg-[#EEF7F2] text-[#1E4F38]",
  branch_lead: "border-[#B8873B]/40 bg-[#FDF8EE] text-[#7A541C]",
  archive_record: "border-stone-300 bg-[#F8F7F4] text-slate-700",
};

const SOURCE_CLASS_META: Record<
  SourceTrustClass,
  { style: string; label: Record<Locale, string> }
> = {
  A: {
    style: "border-[#2A6F4E]/40 bg-[#EEF7F2] text-[#1E4F38]",
    label: {
      ru: "Класс A • Офиц. архив",
      uk: "Клас A • Офіц. архів",
      en: "Class A • Official Archive",
    },
  },
  B: {
    style: "border-[#B8873B]/40 bg-[#FDF8EE] text-[#7A541C]",
    label: {
      ru: "Класс B • Архивный индекс",
      uk: "Клас B • Архівний індекс",
      en: "Class B • Curated Index",
    },
  },
  C: {
    style: "border-stone-300 bg-[#F8F7F4] text-slate-600",
    label: {
      ru: "Класс C • Наводка",
      uk: "Клас C • Наводка",
      en: "Class C • Community Lead",
    },
  },
};

export function RootsResultsView({
  locale,
  scanId,
  tree,
  tier,
  teaser,
  fullReport,
  deepJob,
  deepArchiveAddon,
  fullDossierAddon,
  unlocked,
  isUnlocking = false,
  checkoutError = null,
  onOpenUnlock,
  onConfirmUnlock,
  onRetryDeepResearch,
  onEditTree,
  onResetTree,
}: RootsResultsViewProps) {
  const t = TREE_TRANSLATIONS[locale].results;
  const ot = ONBOARDING_TRANSLATIONS[locale];
  const fv = ot.freeValue;
  const fb = ot.feedbackBridge;

  const intent: UserIntent =
    fullReport?.intent ?? teaser.intent ?? "citizenship";
  const isGenealogy = intent === "genealogy";
  const isQuickMode = (fullReport?.entryMode ?? teaser.entryMode) === "quick";
  const isPaidTier = tier === "deep_archive" || tier === "full_dossier";
  const isJobActive =
    deepJob.status === "queued" || deepJob.status === "running";

  const [linkCopied, setLinkCopied] = useState(false);
  const [screenMode, setScreenMode] = useState<ResultsScreenMode>("report");
  const [feedbackStep, setFeedbackStep] = useState<FeedbackStep>("ask_found");
  const [hasDocsOrGuesses, setHasDocsOrGuesses] = useState(false);
  const [upgradePreferredTier, setUpgradePreferredTier] =
    useState<PaidReportTier>("deep_archive");

  const openInlineUpgrade = (opts: {
    hasDocs: boolean;
    preferred?: PaidReportTier;
  }) => {
    setHasDocsOrGuesses(opts.hasDocs);
    setUpgradePreferredTier(
      opts.preferred ?? (tier === "deep_archive" ? "full_dossier" : "deep_archive")
    );
    setScreenMode("upgrade");
    trackEvent("packages_screen_viewed", {
      locale,
      scanId,
      intent,
      spotlight: opts.hasDocs ? "docs" : "archives",
      currentTier: tier,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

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

  // Dedicated In-App Deep Research Packages & Inline Checkout Screen
  if (screenMode === "upgrade" && onConfirmUnlock) {
    return (
      <DeepUpgradeView
        locale={locale}
        scanId={scanId}
        intent={intent}
        hasDocsOrGuesses={hasDocsOrGuesses}
        currentTier={tier}
        initialSelectedTier={upgradePreferredTier}
        teaser={teaser}
        gapAnalysis={fullReport?.gapAnalysis}
        recommendedDeepActions={fullReport?.recommendedDeepActions}
        isUnlocking={isUnlocking}
        checkoutError={checkoutError}
        onBackToReport={() => {
          setScreenMode("report");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onConfirmUnlock={onConfirmUnlock}
      />
    );
  }

  const hasFindings =
    teaser.totalLeads > 0 ||
    teaser.borderMatchesCount > 0 ||
    (fullReport?.archiveGuides.length ?? 0) > 0 ||
    (fullReport?.freePathwayPreviews?.length ?? 0) > 0 ||
    (fullReport?.surnameSignals.length ?? 0) > 0;

  const countriesReadable = teaser.matchedCountries
    .map((c) => COUNTRY_META[c].names[locale])
    .join(", ");

  const remainingHiddenLeads =
    !isPaidTier && fullReport
      ? Math.max(0, teaser.totalLeads - fullReport.leads.length)
      : 0;

  return (
    <section className="space-y-6">
      {/* 1. PAID DEEP RESEARCH SECTIONS (only shown when user ALREADY paid or job is running) */}
      {(isPaidTier || isJobActive || deepJob.status === "failed") &&
        unlocked &&
        fullReport && (
          <DeepReportSections
            locale={locale}
            tier={tier}
            gapAnalysis={fullReport.gapAnalysis}
            recommendedDeepActions={fullReport.recommendedDeepActions}
            deepJob={deepJob}
            deepArchiveAddon={deepArchiveAddon}
            fullDossierAddon={fullDossierAddon}
            hideFreeUpsell
            onOpenUpgrade={(pref) => {
              if (onConfirmUnlock) {
                openInlineUpgrade({ hasDocs: false, preferred: pref });
              } else {
                onOpenUnlock(pref);
              }
            }}
            onRetryDeepResearch={onRetryDeepResearch}
          />
        )}

      {/* 2. FREE VALUE-FIRST SUMMARY HEADER */}
      <div className="rounded-2xl border border-[#2A6F4E]/30 bg-white p-5 shadow-lg shadow-stone-900/5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2A6F4E]/30 bg-[#EEF7F2] px-3 py-1 text-xs font-bold tracking-wider text-[#2A6F4E]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {hasFindings ? t.foundBadge : t.noLeadsBadge}
            </span>
            {teaser.usedAiSynthesis && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#172B4D]/20 bg-[#172B4D]/5 px-2.5 py-1 text-[11px] font-semibold text-[#172B4D]">
                <ShieldCheck
                  className="h-3.5 w-3.5 text-[#2A6F4E]"
                  aria-hidden="true"
                />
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
          {isGenealogy
            ? locale === "ru"
              ? "Вот что удалось узнать об истории вашей семьи и корнях"
              : locale === "uk"
                ? "Ось що вдалося дізнатися про історію вашої родини"
                : "Here is what we uncovered about your family history & roots"
            : hasFindings
              ? t.foundTitle
              : t.noLeadsTitle}
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-slate-700">
          {fullReport?.executiveSummary ||
            (hasFindings && countriesReadable
              ? t.foundSubtitle(countriesReadable)
              : t.noLeadsSubtitle)}
        </p>

        {fullReport?.familyStory && (
          <p className="mt-2.5 rounded-xl border border-[#B8873B]/25 bg-[#FDF8EE]/70 px-4 py-3 text-xs leading-relaxed text-[#5C4115] sm:text-sm">
            {fullReport.familyStory}
          </p>
        )}

        {/* Country Flag Pills */}
        {teaser.matchedCountries.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {teaser.matchedCountries.map((code) => {
              const meta = COUNTRY_META[code];
              return (
                <span
                  key={code}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold sm:text-sm ${meta.accent}`}
                >
                  <span>{meta.flag}</span>
                  <span>{meta.names[locale]}</span>
                </span>
              );
            })}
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

      {/* 3. INTERACTIVE LIGHT MAP (Entered Ancestors + Geocoded Open-Archive Locations) */}
      {unlocked &&
        fullReport?.geocodedPlaces &&
        fullReport.geocodedPlaces.length > 0 && (
          <RootsMapSection
            locale={locale}
            places={fullReport.geocodedPlaces}
            intent={intent}
          />
        )}

      {/* 4. INTENT-SPECIFIC CORE INSIGHT */}
      {unlocked && fullReport && (
        <>
          {!isGenealogy &&
            fullReport.freePathwayPreviews &&
            fullReport.freePathwayPreviews.length > 0 && (
              <PathwaysBenefitsSection
                locale={locale}
                pathways={fullReport.freePathwayPreviews}
              />
            )}

          {isGenealogy && (
            <GenealogyTimelineSection
              locale={locale}
              townContexts={fullReport.townContexts ?? []}
              leads={fullReport.leads}
              borderFindings={fullReport.borderFindings}
              matchedCountries={teaser.matchedCountries}
            />
          )}

          {/* 5. SURNAME CODE: ONOMASTICS + ARCHIVAL SPELLING VARIANTS */}
          <SurnameCodeSection
            locale={locale}
            surnameSignals={fullReport.surnameSignals}
            surnameVariants={fullReport.surnameVariants ?? []}
          />

          {/* 6. REAL OPEN-ARCHIVE LEADS (Up to 5 free!) */}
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
                            {lead.sourceClass && (
                              <span
                                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold ${SOURCE_CLASS_META[lead.sourceClass].style}`}
                              >
                                {SOURCE_CLASS_META[lead.sourceClass].label[locale]}
                              </span>
                            )}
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

                        {!isGenealogy && lead.citizenshipHint && (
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
                                  intent,
                                  country: lead.country,
                                  sourceName: lead.sourceName,
                                })
                              }
                              className="mt-2 inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-[#172B4D]/20 bg-[#F8F7F4] px-3 py-2 text-xs font-semibold text-[#172B4D] transition hover:border-[#172B4D] hover:bg-[#172B4D] hover:text-white"
                            >
                              <span>{t.openSourceBtn}</span>
                              <ExternalLink
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            </a>
                          );
                        })()}
                      </div>
                    </article>
                  );
                })}
              </div>

              {remainingHiddenLeads > 0 && (
                <p className="rounded-xl border border-stone-200 bg-[#F8F7F4] px-4 py-2.5 text-center text-xs text-slate-600">
                  {fv.moreLeadsNotice(remainingHiddenLeads)}
                </p>
              )}
            </div>
          )}

          {/* 7. DETAILED HISTORICAL BORDER MATCHES (for citizenship mode) */}
          {!isGenealogy && fullReport.borderFindings.length > 0 && (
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

          {/* 8. PAID ARCHIVE GUIDES (only shown when unlocked on paid tier) */}
          {fullReport.archiveGuides.length > 0 && (
            <div className="space-y-3">
              <h3 className="flex items-center gap-2 text-base font-bold text-[#172B4D] sm:text-lg">
                <Building2
                  className="h-4 w-4 text-[#B8873B]"
                  aria-hidden="true"
                />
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
                            <ExternalLink
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </a>
                        );
                      })()}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 9. FREE DIRECT PRE-FILLED ARCHIVE LINKS (2 free on basic, all 6 on paid) */}
          {fullReport.deepLinks.length > 0 && (
            <div className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <div>
                <h3 className="flex items-center gap-2 text-base font-bold text-[#172B4D]">
                  <Compass
                    className="h-4 w-4 text-[#2A6F4E]"
                    aria-hidden="true"
                  />
                  <span>
                    {isPaidTier ? t.deepLinksSectionTitle : fv.freePortalsTitle}
                  </span>
                </h3>
                <p className="mt-1 text-xs text-slate-600">
                  {isPaidTier ? t.deepLinksSectionSub : fv.freePortalsSub}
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
                          tier,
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
          )}

          {/* 10. QUICK-MODE PROMPT TO ADD MORE ANCESTORS (helps collect fuller trees!) */}
          {isQuickMode && teaser.enteredPeopleCount <= 1 && !isPaidTier && (
            <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#2A6F4E]/25 bg-[#EEF7F2]/60 p-5 sm:flex-row sm:items-center print:hidden">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-[#172B4D] sm:text-base">
                  {fv.expandQuickTreeTitle}
                </h3>
                <p className="text-xs leading-relaxed text-slate-600">
                  {fv.expandQuickTreeSub}
                </p>
              </div>
              <button
                type="button"
                onClick={onEditTree}
                className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#172B4D] bg-white px-4 py-2.5 text-xs font-bold text-[#172B4D] transition hover:bg-[#172B4D] hover:text-white sm:w-auto"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{fv.expandQuickTreeBtn}</span>
              </button>
            </div>
          )}

          {/* 11. CONVERSATIONAL APP-STYLE DECISION CARD AT BOTTOM (ONLY ON FREE TIER) */}
          {!isPaidTier && !isJobActive && (
            <div className="rounded-2xl border-2 border-[#172B4D]/20 bg-white p-5 shadow-xl shadow-stone-900/5 sm:p-7 print:hidden">
              {/* Decision Step 1: Did you find the person you were looking for? */}
              {feedbackStep === "ask_found" && (
                <div className="mx-auto max-w-2xl space-y-5 text-center">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B8873B]/35 bg-[#FDF8EE] px-3 py-1 text-[11px] font-bold text-[#8A6120]">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    {fb.questionBadge}
                  </span>

                  <div>
                    <h3 className="text-xl font-extrabold text-[#172B4D] sm:text-2xl">
                      {fb.questionTitle}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                      {fb.questionSub}
                    </p>
                  </div>

                  <div className="grid gap-3 pt-1 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => {
                        trackEvent("results_found_match_answered", {
                          locale,
                          scanId,
                          intent,
                          found: true,
                          leadsCount: teaser.totalLeads,
                        });
                        setFeedbackStep("found_yes");
                      }}
                      className="flex min-h-16 flex-col items-center justify-center rounded-2xl border-2 border-[#2A6F4E]/35 bg-[#EEF7F2]/60 px-4 py-3.5 text-center transition hover:border-[#2A6F4E] hover:bg-[#EEF7F2]"
                    >
                      <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#1E4F38] sm:text-base">
                        <ThumbsUp className="h-4 w-4" aria-hidden="true" />
                        <span>{fb.yesBtnTitle}</span>
                      </span>
                      <span className="mt-0.5 text-[11px] text-slate-600">
                        {fb.yesBtnSub}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        trackEvent("results_found_match_answered", {
                          locale,
                          scanId,
                          intent,
                          found: false,
                          leadsCount: teaser.totalLeads,
                        });
                        setFeedbackStep("ask_docs");
                      }}
                      className="flex min-h-16 flex-col items-center justify-center rounded-2xl border-2 border-[#172B4D] bg-[#172B4D] px-4 py-3.5 text-center text-white shadow-md shadow-[#172B4D]/15 transition hover:bg-[#1E3A68]"
                    >
                      <span className="inline-flex items-center gap-1.5 text-sm font-extrabold sm:text-base">
                        <span>{fb.noBtnTitle}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="mt-0.5 text-[11px] text-slate-200">
                        {fb.noBtnSub}
                      </span>
                    </button>
                  </div>
                </div>
              )}

              {/* Branch YES: Celebration + Save Link + Optional Deep Letters */}
              {feedbackStep === "found_yes" && (
                <div className="mx-auto max-w-xl space-y-4 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#2A6F4E]/30 bg-[#EEF7F2] text-[#2A6F4E]">
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="text-xl font-extrabold text-[#172B4D]">
                    {fb.yesStateTitle}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {fb.yesStateSub}
                  </p>

                  <div className="flex flex-col gap-2.5 pt-2 sm:flex-row sm:justify-center">
                    {scanId && (
                      <button
                        type="button"
                        onClick={handleCopyReportLink}
                        className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-[#172B4D] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#1E3A68]"
                      >
                        {linkCopied ? (
                          <>
                            <Check className="h-4 w-4" aria-hidden="true" />
                            <span>{fb.yesCopiedLinkBtn}</span>
                          </>
                        ) : (
                          <>
                            <Link2 className="h-4 w-4" aria-hidden="true" />
                            <span>{fb.yesCopyLinkBtn}</span>
                          </>
                        )}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={onEditTree}
                      className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-xs font-bold text-[#172B4D] transition hover:border-[#172B4D]"
                    >
                      <span>{fb.yesCheckAnotherBtn}</span>
                    </button>
                  </div>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (onConfirmUnlock) {
                          openInlineUpgrade({ hasDocs: false });
                        } else {
                          onOpenUnlock("deep_archive");
                        }
                      }}
                      className="text-xs font-semibold text-[#8A6120] underline-offset-2 hover:text-[#172B4D] hover:underline"
                    >
                      {fb.yesExploreDeepBtn}
                    </button>
                  </div>
                </div>
              )}

              {/* Branch NO -> Step 2: Do you have old documents or family guesses? */}
              {feedbackStep === "ask_docs" && (
                <div className="mx-auto max-w-2xl space-y-5">
                  <button
                    type="button"
                    onClick={() => setFeedbackStep("ask_found")}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-[#172B4D]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{fb.backToQuestionBtn}</span>
                  </button>

                  <div className="text-center">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2A6F4E]/30 bg-[#EEF7F2] px-3 py-1 text-[11px] font-bold text-[#1E4F38]">
                      <FileSearch2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {fb.docsStepBadge}
                    </span>
                    <h3 className="mt-3 text-xl font-extrabold text-[#172B4D] sm:text-2xl">
                      {fb.docsStepTitle}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                      {fb.docsStepSub}
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => {
                        trackEvent("results_has_docs_answered", {
                          locale,
                          scanId,
                          intent,
                          hasDocsOrGuesses: true,
                        });
                        if (onConfirmUnlock) {
                          openInlineUpgrade({ hasDocs: true });
                        } else {
                          onOpenUnlock("deep_archive");
                        }
                      }}
                      className="flex min-h-20 flex-col items-center justify-center rounded-2xl border-2 border-[#2A6F4E] bg-[#EEF7F2]/70 px-4 py-4 text-center transition hover:bg-[#EEF7F2] hover:shadow-md"
                    >
                      <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#172B4D] sm:text-base">
                        <span>{fb.docsYesTitle}</span>
                        <ArrowRight className="h-4 w-4 text-[#2A6F4E]" aria-hidden="true" />
                      </span>
                      <span className="mt-1 text-xs text-slate-600">
                        {fb.docsYesSub}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        trackEvent("results_has_docs_answered", {
                          locale,
                          scanId,
                          intent,
                          hasDocsOrGuesses: false,
                        });
                        if (onConfirmUnlock) {
                          openInlineUpgrade({ hasDocs: false });
                        } else {
                          onOpenUnlock("deep_archive");
                        }
                      }}
                      className="flex min-h-20 flex-col items-center justify-center rounded-2xl border-2 border-stone-200 bg-[#F8F7F4] px-4 py-4 text-center transition hover:border-[#172B4D] hover:bg-white hover:shadow-md"
                    >
                      <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#172B4D] sm:text-base">
                        <span>{fb.docsNoTitle}</span>
                        <ArrowRight className="h-4 w-4 text-slate-500" aria-hidden="true" />
                      </span>
                      <span className="mt-1 text-xs text-slate-600">
                        {fb.docsNoSub}
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Footer Actions */}
      <div className="flex flex-col items-stretch justify-center gap-2.5 pt-2 sm:flex-row sm:items-center sm:gap-3 print:hidden">
        {tree && (
          <button
            type="button"
            onClick={() => {
              downloadTreeAsGedcom(tree);
              trackEvent("gedcom_exported", {
                locale,
                scanId,
                intent,
                source: "results_footer",
              });
            }}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#2A6F4E]/40 bg-[#EEF7F2] px-5 py-2.5 text-xs font-bold text-[#1E4F38] shadow-2xs transition hover:bg-[#2A6F4E] hover:text-white sm:text-sm"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>
              {locale === "ru"
                ? "Скачать дерево (.ged)"
                : locale === "uk"
                  ? "Завантажити дерево (.ged)"
                  : "Download Tree (.ged)"}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={onEditTree}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-xs font-bold text-[#172B4D] shadow-2xs transition hover:border-[#172B4D] sm:text-sm"
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
          <span>{t.editTreeBtn}</span>
        </button>

        <button
          type="button"
          onClick={onResetTree}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-stone-200 bg-[#F8F7F4] px-5 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-stone-300 hover:text-[#172B4D] sm:text-sm"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>{t.newTreeBtn}</span>
        </button>
      </div>
    </section>
  );
}
