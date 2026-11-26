"use client";

import Link from "next/link";
import {
  Archive,
  ArrowRight,
  Award,
  Banknote,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileQuestion,
  GitBranch,
  Globe2,
  MapPin,
  Sparkles,
  Trees,
} from "lucide-react";
import { Header } from "@/components/Header";
import { useLocale } from "@/components/LocaleProvider";
import { LANDING_TRANSLATIONS } from "@/lib/i18n/landingTranslations";
import { COUNTRY_META } from "@/lib/i18n/translations";

const PAIN_ICONS = [Globe2, Banknote, FileQuestion, Clock] as const;

export function LandingPageView() {
  const { locale, setLocale } = useLocale();
  const t = LANDING_TRANSLATIONS[locale];

  return (
    <div className="flex min-h-dvh flex-col">
      <Header locale={locale} onLocaleChange={setLocale} />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-14 px-3 py-7 pb-28 sm:space-y-20 sm:px-6 sm:py-12 md:pb-16">
        {/* 1. HERO SECTION */}
        <section className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-5 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-300">
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t.hero.badge}</span>
            </div>

            <h1 className="text-[clamp(1.65rem,1.15rem+2.5vw,2.95rem)] font-extrabold leading-[1.12] tracking-tight text-white">
              {t.hero.title}
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              {t.hero.subtitle}
            </p>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
              <Link
                href="/tree"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:brightness-110 sm:text-base"
              >
                <span>{t.hero.primaryCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <a
                href="#countries"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-5 py-3.5 text-sm font-semibold text-slate-200 transition hover:border-emerald-500/50 hover:text-white"
              >
                <Award className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                <span>{t.hero.secondaryCta}</span>
              </a>
            </div>

            <ul className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-xs text-slate-300">
              {t.hero.trustItems.map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-emerald-400"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Mini Roots Tree -> Citizenship & Residency Leads Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-800/90 bg-slate-950/90 p-5 shadow-2xl shadow-emerald-950/30">
              <div className="mb-4 flex items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
                  <Trees className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {t.hero.preview.treeTitle}
                </span>
                <span className="shrink-0 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-300">
                  {t.hero.preview.timeBadge}
                </span>
              </div>

              {/* Mini tree diagram */}
              <div className="flex flex-col items-center">
                <div className="w-40 rounded-xl border border-emerald-500/60 bg-slate-900 px-3 py-2 text-center shadow-sm">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                    {t.hero.preview.you}
                  </div>
                  <div className="text-xs font-semibold text-white">
                    Alex Sokolov
                  </div>
                </div>

                <div
                  aria-hidden="true"
                  className="h-4 w-px bg-emerald-500/50"
                />

                <div className="grid w-full grid-cols-2 gap-3 border-t border-emerald-500/40 pt-3">
                  <div className="rounded-xl border border-slate-700/80 bg-slate-900/85 px-2.5 py-2 text-center">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {t.hero.preview.mother}
                    </div>
                    <div className="truncate text-xs font-semibold text-slate-100">
                      Maria Kowalska
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-700/80 bg-slate-900/85 px-2.5 py-2 text-center">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {t.hero.preview.father}
                    </div>
                    <div className="truncate text-xs font-semibold text-slate-100">
                      Anna Berzina
                    </div>
                  </div>
                </div>
              </div>

              {/* Passport & Residency Benefits Preview */}
              <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5">
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                    {t.hero.preview.foundBadge}
                  </span>
                </div>

                <div className="space-y-1.5">
                  {t.hero.preview.benefitsList.map((b) => {
                    const meta = COUNTRY_META[b.country];
                    return (
                      <div
                        key={b.country}
                        className="flex items-center justify-between gap-2 rounded-lg border border-slate-800/80 bg-slate-950/85 px-2.5 py-1.5 text-xs"
                      >
                        <span className="font-semibold text-white">
                          {meta.flag} {meta.names[locale]}
                        </span>
                        <span className="truncate font-medium text-emerald-300">
                          {b.label}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-slate-300">
                  <CheckCircle2
                    className="h-3.5 w-3.5 shrink-0 text-emerald-400"
                    aria-hidden="true"
                  />
                  <span>{t.hero.preview.outcomeNote}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. ELIGIBLE COUNTRIES & CITIZEN BENEFITS (KILLER FEATURE) */}
        <section
          id="countries"
          aria-labelledby="countries-heading"
          className="scroll-mt-20 space-y-6"
        >
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-300">
              {t.countries.eyebrow}
            </span>
            <h2
              id="countries-heading"
              className="mt-2 text-2xl font-extrabold text-white sm:text-3xl"
            >
              {t.countries.title}
            </h2>
            <p className="mt-2 text-sm text-slate-300 sm:text-base">
              {t.countries.subtitle}
            </p>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {t.countries.items.map((item) => {
              const meta = COUNTRY_META[item.country];
              return (
                <article
                  key={item.country}
                  className="flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-slate-950/90 p-5 shadow-lg transition hover:border-emerald-500/40"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.accent}`}
                      >
                        <span>{meta.flag}</span>
                        <span>{meta.names[locale]}</span>
                      </span>
                      <span className="rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                        {item.benefitBadge}
                      </span>
                    </div>

                    <h3 className="mt-3 text-base font-bold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                      {item.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="text-center">
            <Link
              href="/tree"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/50 bg-emerald-500/10 px-5 py-3 text-sm font-bold text-emerald-200 transition hover:bg-emerald-500/20 hover:text-white"
            >
              <span>{t.countries.cta}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* 3. PAIN POINTS SECTION */}
        <section aria-labelledby="pains-heading" className="space-y-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-rose-300">
              {t.pains.eyebrow}
            </span>
            <h2
              id="pains-heading"
              className="mt-2 text-2xl font-extrabold text-white sm:text-3xl"
            >
              {t.pains.title}
            </h2>
            <p className="mt-2 text-sm text-slate-300 sm:text-base">
              {t.pains.subtitle}
            </p>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {t.pains.items.map((item, idx) => {
              const Icon = PAIN_ICONS[idx];
              return (
                <article
                  key={item.title}
                  className="flex flex-col rounded-2xl border border-slate-800/90 bg-slate-950/85 p-5 shadow-lg"
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-500/35 bg-rose-500/10 text-rose-300">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <span className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                      {item.tag}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>

          <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/10 px-5 py-4 text-center text-sm font-semibold text-emerald-100 sm:text-base">
            {t.pains.bridgeBanner}
          </div>
        </section>

        {/* 4. HOW IT WORKS */}
        <section aria-labelledby="how-heading" className="space-y-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-300">
              {t.howItWorks.eyebrow}
            </span>
            <h2
              id="how-heading"
              className="mt-2 text-2xl font-extrabold text-white sm:text-3xl"
            >
              {t.howItWorks.title}
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {t.howItWorks.steps.map((s) => (
              <div
                key={s.step}
                className="rounded-2xl border border-slate-800 bg-slate-950/90 p-5 shadow-lg"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-500/40 bg-cyan-500/10 font-mono text-xs font-bold text-cyan-300">
                  {s.step}
                </span>
                <h3 className="mt-3 text-base font-bold text-white sm:text-lg">
                  {s.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                  {s.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 5. WHAT YOU DISCOVER (EXAMPLE REPORT + SINGLE CALM PRICING NOTE) */}
        <section
          id="report"
          aria-labelledby="sample-heading"
          className="scroll-mt-20 space-y-6"
        >
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-300">
              {t.sampleReport.eyebrow}
            </span>
            <h2
              id="sample-heading"
              className="mt-2 text-2xl font-extrabold text-white sm:text-3xl"
            >
              {t.sampleReport.title}
            </h2>
            <p className="mt-2 text-sm text-slate-300 sm:text-base">
              {t.sampleReport.subtitle}
            </p>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {t.sampleReport.highlights.map((item) => (
              <div
                key={item}
                className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2.5 text-xs font-medium text-slate-200 sm:text-sm"
              >
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-emerald-400"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </div>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {t.sampleReport.cards.map((card) => {
              const meta = COUNTRY_META[card.country];
              return (
                <article
                  key={card.relativeName}
                  className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-950/90 p-5 shadow-lg"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.accent}`}
                      >
                        {meta.flag} {meta.names[locale]}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                          {card.benefitBadge}
                        </span>
                        <span className="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-xs text-cyan-300">
                          {card.era}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-white">
                        {card.relativeName}
                      </h3>
                      <span className="text-[11px] text-slate-400">
                        {t.sampleReport.sampleBadge}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-emerald-300">
                      {card.relationLabel}
                    </p>

                    <div className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-300">
                      <MapPin
                        className="h-3.5 w-3.5 shrink-0 text-slate-400"
                        aria-hidden="true"
                      />
                      <span>{card.city}</span>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 border-t border-slate-800/80 pt-3 text-xs">
                    <div className="flex items-start gap-2 text-slate-300">
                      <GitBranch
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400"
                        aria-hidden="true"
                      />
                      <span>
                        <strong className="text-slate-200">
                          {t.sampleReport.linkedLabel}:{" "}
                        </strong>
                        {card.linkedAncestor}
                      </span>
                    </div>

                    <div className="flex items-start gap-2 text-slate-400">
                      <Archive
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400"
                        aria-hidden="true"
                      />
                      <span>
                        <strong className="text-slate-300">
                          {t.sampleReport.archiveLabel}:{" "}
                        </strong>
                        {card.archiveSource}
                      </span>
                    </div>

                    <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200">
                      <strong className="font-semibold">
                        {t.sampleReport.heritageLabel}:{" "}
                      </strong>
                      {card.heritageHint}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <p className="mx-auto max-w-2xl text-center text-xs leading-relaxed text-slate-400 sm:text-sm">
            {t.sampleReport.pricingNote}
          </p>
        </section>

        {/* 6. FAQ ACCORDION (native <details>, no headings inside <summary>) */}
        <section
          className="faq-accordion mx-auto max-w-3xl space-y-5"
          aria-labelledby="faq-heading"
        >
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
              {t.faq.eyebrow}
            </span>
            <h2
              id="faq-heading"
              className="mt-2 text-2xl font-extrabold text-white sm:text-3xl"
            >
              {t.faq.title}
            </h2>
          </div>

          <div className="space-y-2.5">
            {t.faq.items.map((item) => (
              <details
                key={item.question}
                className="group rounded-2xl border border-slate-800 bg-slate-950/90 px-4 py-3.5 sm:px-5"
              >
                <summary className="flex cursor-pointer list-none items-center gap-3 text-sm font-semibold text-white select-none sm:text-base [&::-webkit-details-marker]:hidden [&::marker]:hidden">
                  <ChevronDown
                    className="h-4 w-4 shrink-0 -rotate-90 text-emerald-400 transition-transform duration-200 group-open:rotate-0 motion-reduce:transition-none"
                    aria-hidden="true"
                  />
                  <span>{item.question}</span>
                </summary>
                <p className="mt-2.5 pl-7 text-xs leading-relaxed text-slate-300 sm:text-sm">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* 7. FINAL CTA */}
        <section className="rounded-2xl border border-emerald-500/35 bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950/40 p-6 text-center shadow-2xl sm:p-10">
          <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
            {t.finalCta.title}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-300 sm:text-base">
            {t.finalCta.subtitle}
          </p>
          <div className="mt-6">
            <Link
              href="/tree"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-7 py-4 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:brightness-110 sm:text-base"
            >
              <span>{t.finalCta.button}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800/80 bg-slate-950/80 pb-24 pt-5 text-center text-xs text-slate-400 md:pb-5">
        <div className="mx-auto max-w-4xl px-4">{t.disclaimer}</div>
      </footer>

      {/* Sticky mobile bottom CTA */}
      <div className="safe-bottom-bar fixed inset-x-0 bottom-0 z-20 border-t border-slate-800/90 bg-[#060913]/95 pt-2.5 backdrop-blur-md md:hidden">
        <Link
          href="/tree"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-5 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:brightness-110"
        >
          <span>{t.finalCta.stickyMobileCta}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
