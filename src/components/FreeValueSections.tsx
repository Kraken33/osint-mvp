"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Globe2,
  Landmark,
  Languages,
  Lock,
  MapPin,
  Sparkles,
} from "lucide-react";
import { ONBOARDING_TRANSLATIONS } from "@/lib/i18n/onboardingTranslations";
import { COUNTRY_META } from "@/lib/i18n/translations";
import { TREE_TRANSLATIONS } from "@/lib/i18n/treeTranslations";
import type {
  FreePathwayPreview,
  GeocodedMapPlace,
  RealBorderFinding,
  RealTreeLead,
  SurnameVariantPreview,
  TownHistoricalContext,
  UserIntent,
} from "@/lib/tree/treeTypes";
import type { ConfidenceLevel, CountryCode, Locale } from "@/lib/types";

const HistoricalMap = dynamic(() => import("@/components/HistoricalMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-72 items-center justify-center rounded-2xl border border-stone-200 bg-white text-xs text-slate-500">
      …
    </div>
  ),
});

const CONFIDENCE_STYLES: Record<ConfidenceLevel, string> = {
  high: "border-[#2A6F4E]/35 bg-[#EEF7F2] text-[#1E4F38]",
  medium: "border-[#B8873B]/40 bg-[#FDF8EE] text-[#7A541C]",
  low: "border-stone-300 bg-[#F8F7F4] text-slate-600",
};

interface RootsMapSectionProps {
  locale: Locale;
  places: GeocodedMapPlace[];
  intent: UserIntent;
}

export function RootsMapSection({
  locale,
  places,
  intent,
}: RootsMapSectionProps) {
  if (places.length === 0) return null;

  const matchedIds = Array.from(
    new Set(places.flatMap((p) => p.matchedBorderIds))
  );

  return (
    <HistoricalMap
      locale={locale}
      places={places}
      matchedBorderIds={matchedIds}
      intent={intent}
      theme="light"
    />
  );
}

interface PathwaysBenefitsSectionProps {
  locale: Locale;
  pathways: FreePathwayPreview[];
  onExploreDeep?: () => void;
}

export function PathwaysBenefitsSection({
  locale,
  pathways,
  onExploreDeep,
}: PathwaysBenefitsSectionProps) {
  if (pathways.length === 0) return null;
  const fv = ONBOARDING_TRANSLATIONS[locale].freeValue;
  const chanceLabel = TREE_TRANSLATIONS[locale].deepReport.chanceLabel;

  return (
    <div className="space-y-3">
      <div>
        <h3 className="flex items-center gap-2 text-base font-bold text-[#172B4D] sm:text-lg">
          <Award className="h-4 w-4 text-[#B8873B]" aria-hidden="true" />
          <span>{fv.pathwaysTitle}</span>
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
          {fv.pathwaysSub}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {pathways.map((p) => {
          const meta = COUNTRY_META[p.country];
          return (
            <article
              key={p.id}
              className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.accent}`}
                  >
                    <span>{meta.flag}</span>
                    <span>{meta.names[locale]}</span>
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${CONFIDENCE_STYLES[p.confidence]}`}
                  >
                    {chanceLabel[p.confidence]}
                  </span>
                </div>

                <h4 className="mt-3 text-base font-bold text-[#172B4D]">
                  {p.programTitle}
                </h4>
                <p className="mt-0.5 font-mono text-[11px] text-[#8A6120]">
                  {p.legalBasis}
                </p>

                {p.matchedReason && (
                  <div className="mt-2.5 rounded-lg border border-[#2A6F4E]/20 bg-[#EEF7F2]/60 px-3 py-2 text-xs text-[#1E4F38]">
                    <strong>{fv.matchedReasonLabel} </strong>
                    {p.matchedReason}
                  </div>
                )}

                <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {p.summary}
                </p>
              </div>

              <div className="mt-4 space-y-2.5 border-t border-stone-200 pt-3">
                {p.benefitsToday.length > 0 && (
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#172B4D]">
                      {fv.benefitsTodayLabel}
                    </div>
                    <ul className="mt-1.5 space-y-1.5">
                      {p.benefitsToday.map((b) => (
                        <li
                          key={b}
                          className="flex items-start gap-1.5 text-xs text-slate-700"
                        >
                          <CheckCircle2
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2A6F4E]"
                            aria-hidden="true"
                          />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {p.languageRequirement && (
                  <div className="flex items-start gap-1.5 rounded-lg bg-[#F8F7F4] px-2.5 py-2 text-[11px] text-slate-600">
                    <Languages
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500"
                      aria-hidden="true"
                    />
                    <span>
                      <strong className="text-[#172B4D]">
                        {fv.languageHintLabel}{" "}
                      </strong>
                      {p.languageRequirement}
                    </span>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {onExploreDeep && (
        <div className="pt-1 print:hidden">
          <button
            type="button"
            onClick={onExploreDeep}
            className="inline-flex w-full items-center justify-between gap-2 rounded-xl border border-[#B8873B]/45 bg-[#FDF8EE] px-4 py-3 text-left text-xs font-bold text-[#172B4D] transition hover:border-[#172B4D] hover:bg-white sm:text-sm"
          >
            <span>{fv.pathwayUpgradeCta}</span>
            <ArrowRight
              className="h-4 w-4 shrink-0 text-[#8A6120]"
              aria-hidden="true"
            />
          </button>
        </div>
      )}
    </div>
  );
}

const KEY_PASSPORT_COUNTRIES: CountryCode[] = [
  "DE",
  "PL",
  "IL",
  "RO",
  "LV",
  "LT",
];

interface PassportCoverageHookCardProps {
  locale: Locale;
  matchedCountries: CountryCode[];
  onCheckClosedArchives: (selectedCountry?: CountryCode) => void;
}

export function PassportCoverageHookCard({
  locale,
  matchedCountries,
  onCheckClosedArchives,
}: PassportCoverageHookCardProps) {
  const fv = ONBOARDING_TRANSLATIONS[locale].freeValue;

  const matchedReadable = matchedCountries
    .map((c) => `${COUNTRY_META[c].flag} ${COUNTRY_META[c].names[locale]}`)
    .join(", ");

  const otherCountries = KEY_PASSPORT_COUNTRIES.filter(
    (c) => !matchedCountries.includes(c)
  );
  const lockedList =
    otherCountries.length > 0 ? otherCountries : KEY_PASSPORT_COUNTRIES;

  return (
    <div className="space-y-4 rounded-2xl border border-[#B8873B]/45 bg-[#FDF8EE]/75 p-5 shadow-sm print:hidden">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B8873B]/35 bg-white px-3 py-1 text-[11px] font-bold text-[#8A6120]">
          <Award className="h-3.5 w-3.5" aria-hidden="true" />
          {fv.passportHookBadge}
        </span>

        <h3 className="text-base font-extrabold leading-snug text-[#172B4D] sm:text-lg">
          {matchedCountries.length > 0
            ? fv.passportHookTitleFound(matchedReadable)
            : fv.passportHookTitleNone}
        </h3>

        <p className="text-xs leading-relaxed text-[#5C4115] sm:text-sm">
          {fv.passportHookBody}
        </p>
      </div>

      <div className="space-y-2">
        <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#8A6120]">
          <Lock className="h-3 w-3" aria-hidden="true" />
          <span>{fv.passportHookLockedLabel}</span>
        </p>

        <div className="flex flex-wrap gap-1.5">
          {lockedList.map((code) => {
            const meta = COUNTRY_META[code];
            return (
              <button
                key={code}
                type="button"
                onClick={() => onCheckClosedArchives(code)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#B8873B]/35 bg-white px-3 py-1.5 text-xs font-semibold text-[#172B4D] transition hover:border-[#172B4D] hover:bg-[#172B4D] hover:text-white"
              >
                <Lock className="h-3 w-3 opacity-65" aria-hidden="true" />
                <span>{meta.flag}</span>
                <span>{meta.names[locale]}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-0.5">
        <button
          type="button"
          onClick={() => onCheckClosedArchives()}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#1E3A68] sm:w-auto sm:text-sm"
        >
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{fv.passportHookCta}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

interface SurnameCodeSectionProps {
  locale: Locale;
  surnameSignals: Array<{
    surname: string;
    origin: string;
    countries: CountryCode[];
    confidence: ConfidenceLevel;
    reason: string;
  }>;
  surnameVariants: SurnameVariantPreview[];
}

export function SurnameCodeSection({
  locale,
  surnameSignals,
  surnameVariants,
}: SurnameCodeSectionProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const fv = ONBOARDING_TRANSLATIONS[locale].freeValue;

  if (surnameSignals.length === 0 && surnameVariants.length === 0) return null;

  const signalBySurname = new Map(
    surnameSignals.map((s) => [s.surname.toLowerCase(), s])
  );

  const items =
    surnameVariants.length > 0
      ? surnameVariants
      : surnameSignals.map((s) => ({
          surname: s.surname,
          cyrillic: s.surname,
          latinPrimary: s.surname,
          variants: [s.surname],
        }));

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="space-y-3">
      <div>
        <h3 className="flex items-center gap-2 text-base font-bold text-[#172B4D] sm:text-lg">
          <BookOpen className="h-4 w-4 text-[#B8873B]" aria-hidden="true" />
          <span>{fv.surnameCodeTitle}</span>
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-600">
          {fv.surnameCodeSub}
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {items.slice(0, 4).map((item) => {
          const signal = signalBySurname.get(item.surname.toLowerCase());
          const allSpellings = Array.from(
            new Set([item.cyrillic, item.latinPrimary, ...item.variants])
          ).filter(Boolean);
          const isCopied = copiedKey === item.surname;

          return (
            <div
              key={item.surname}
              className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-base font-extrabold text-[#172B4D]">
                    {item.surname}
                  </span>
                  {signal && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#B8873B]/35 bg-[#FDF8EE] px-2.5 py-0.5 text-[11px] font-semibold text-[#8A6120]">
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                      {signal.origin}
                    </span>
                  )}
                </div>

                {signal && (
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {signal.reason}
                  </p>
                )}

                {signal && signal.countries.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {signal.countries.map((c) => {
                      const meta = COUNTRY_META[c];
                      return (
                        <span
                          key={c}
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${meta.accent}`}
                        >
                          {meta.flag} {meta.names[locale]}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>

              {allSpellings.length > 0 && (
                <div className="mt-3 border-t border-stone-100 pt-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-slate-500">
                      {fv.archiveSpellingsLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(item.surname, allSpellings.join(", "))
                      }
                      className="inline-flex items-center gap-1 rounded-md border border-stone-200 bg-[#F8F7F4] px-2 py-0.5 text-[11px] font-semibold text-[#172B4D] transition hover:border-[#172B4D]"
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3 w-3 text-[#2A6F4E]" aria-hidden="true" />
                          <span>{fv.copiedVariantsBtn}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" aria-hidden="true" />
                          <span>{fv.copyVariantsBtn}</span>
                        </>
                      )}
                    </button>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {allSpellings.map((sp) => (
                      <span
                        key={sp}
                        className="rounded-md border border-stone-200 bg-[#F8F7F4] px-2 py-0.5 font-mono text-xs text-[#172B4D]"
                      >
                        {sp}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface GenealogyTimelineSectionProps {
  locale: Locale;
  townContexts: TownHistoricalContext[];
  leads: RealTreeLead[];
  borderFindings: RealBorderFinding[];
  matchedCountries: CountryCode[];
}

export function GenealogyTimelineSection({
  locale,
  townContexts,
  leads,
  borderFindings,
  matchedCountries,
}: GenealogyTimelineSectionProps) {
  const fv = ONBOARDING_TRANSLATIONS[locale].freeValue;

  const timelineEvents = [
    ...townContexts.map((tc, idx) => ({
      id: `tc-${idx}`,
      era: tc.birthYear || "1900–1945",
      title: `${tc.ancestorName} — ${tc.place}`,
      subtitle: tc.historicalRegion,
      description: tc.summary,
    })),
    ...leads.slice(0, 3).map((lead) => ({
      id: `tl-${lead.id}`,
      era: lead.era,
      title: lead.title,
      subtitle: `${lead.location} • ${lead.sourceName}`,
      description: lead.relationNote,
    })),
  ].slice(0, 6);

  const countriesText = matchedCountries
    .map((c) => `${COUNTRY_META[c].flag} ${COUNTRY_META[c].names[locale]}`)
    .join(", ");

  return (
    <div className="space-y-6">
      {/* Historical Town Contexts */}
      {townContexts.length > 0 && (
        <div className="space-y-3">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-[#172B4D] sm:text-lg">
              <Landmark className="h-4 w-4 text-[#B8873B]" aria-hidden="true" />
              <span>{fv.townContextsTitle}</span>
            </h3>
            <p className="mt-1 text-xs text-slate-600">{fv.townContextsSub}</p>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {townContexts.map((tc, idx) => (
              <div
                key={`${tc.place}-${idx}`}
                className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#172B4D]">
                    <MapPin className="h-3.5 w-3.5 text-[#2A6F4E]" aria-hidden="true" />
                    {tc.place}
                  </span>
                  {tc.birthYear && (
                    <span className="rounded-md border border-stone-200 bg-[#F8F7F4] px-2 py-0.5 font-mono text-xs text-slate-600">
                      {tc.birthYear}
                    </span>
                  )}
                </div>
                <div className="mt-1 text-xs font-semibold text-[#8A6120]">
                  {tc.historicalRegion}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {tc.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Family Timeline */}
      {timelineEvents.length > 0 && (
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <h3 className="flex items-center gap-2 text-base font-bold text-[#172B4D]">
            <Clock className="h-4 w-4 text-[#2A6F4E]" aria-hidden="true" />
            <span>{fv.timelineTitle}</span>
          </h3>
          <p className="mt-1 text-xs text-slate-600">{fv.timelineSub}</p>

          <ol className="mt-4 space-y-4 border-l-2 border-[#B8873B]/40 pl-4">
            {timelineEvents.map((ev) => (
              <li key={ev.id} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#172B4D] shadow-xs"
                />
                <div className="font-mono text-[11px] font-bold text-[#8A6120]">
                  {ev.era}
                </div>
                <div className="text-sm font-bold text-[#172B4D]">
                  {ev.title}
                </div>
                <div className="text-xs font-medium text-[#2A6F4E]">
                  {ev.subtitle}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {ev.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Gentle informational note if historical borders also overlapped */}
      {borderFindings.length > 0 && countriesText && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-[#2A6F4E]/25 bg-[#EEF7F2]/60 px-4 py-3 text-xs text-[#1E4F38]">
          <Globe2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{fv.genealogyBorderNote(countriesText)}</span>
        </div>
      )}
    </div>
  );
}
