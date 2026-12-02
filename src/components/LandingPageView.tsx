"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  Search,
  Sparkles,
  Trees,
} from "lucide-react";
import { Header } from "@/components/Header";
import { useLocale } from "@/components/LocaleProvider";
import { SiteFooter } from "@/components/SiteFooter";
import { trackEvent } from "@/lib/analytics/track";
import { LANDING_TRANSLATIONS } from "@/lib/i18n/landingTranslations";
import { COUNTRY_META } from "@/lib/i18n/translations";
import {
  clearPendingCheckout,
  readLastReportId,
  readPendingCheckout,
} from "@/lib/payments/startCheckout";

const PAIN_ICONS = [Globe2, Banknote, FileQuestion, Clock] as const;

export function LandingPageView() {
  const router = useRouter();
  const { locale } = useLocale();
  const t = LANDING_TRANSLATIONS[locale];
  const qc = t.hero.quickCheck;

  const [quickSurname, setQuickSurname] = useState("");
  const [quickPlace, setQuickPlace] = useState("");
  const [quickYear, setQuickYear] = useState("");
  const [quickError, setQuickError] = useState<string | null>(null);
  const [savedReportId, setSavedReportId] = useState<string | null>(null);
  const [paidRecoveryId, setPaidRecoveryId] = useState<string | null>(null);

  useEffect(() => {
    trackEvent("landing_viewed", { locale });
  }, [locale]);

  // Recover paid Apple Pay / SBP orders if browser Back landed on `/` instead of `/report/[scanId]`
  useEffect(() => {
    let checking = false;

    const checkRecovery = async () => {
      const lastId = readLastReportId();
      if (lastId) setSavedReportId(lastId);

      const pending = readPendingCheckout();
      if (!pending || checking) return;
      checking = true;
      try {
        const res = await fetch("/api/checkout/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            scanId: pending.scanId,
            contractId: pending.contractId,
            expectedTier: pending.targetTier,
          }),
        });
        if (!res.ok) return;
        const data = (await res.json()) as { paid?: boolean };
        if (data.paid) {
          clearPendingCheckout(pending.scanId);
          setPaidRecoveryId(pending.scanId);
          setSavedReportId(pending.scanId);
          // Auto-open unlocked report if returning within 30 minutes of checkout
          if (Date.now() - pending.createdAt < 30 * 60 * 1000) {
            router.push(`/report/${encodeURIComponent(pending.scanId)}`);
          }
        }
      } catch {
        // Ignore transient network errors
      } finally {
        checking = false;
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void checkRecovery();
      }
    };

    void checkRecovery();
    window.addEventListener("pageshow", checkRecovery);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pageshow", checkRecovery);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [router]);

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const surname = quickSurname.trim();
    const place = quickPlace.trim();
    const year = quickYear.trim();

    if (!surname && !place) {
      setQuickError(qc.validationEmpty);
      return;
    }
    setQuickError(null);

    trackEvent("landing_cta_clicked", {
      placement: "quick_widget",
      locale,
      hasSurname: Boolean(surname),
      hasPlace: Boolean(place),
      hasYear: Boolean(year),
    });

    const params = new URLSearchParams({ quick: "1" });
    if (surname) params.set("surname", surname);
    if (place) params.set("place", place);
    if (year) params.set("year", year);

    router.push(`/tree?${params.toString()}`, { scroll: true });
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <Header locale={locale} />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-14 px-3 py-7 pb-28 sm:space-y-20 sm:px-6 sm:py-12 md:pb-16">
        {(paidRecoveryId || savedReportId) && (
          <div
            className={`flex flex-col items-start justify-between gap-3 rounded-2xl border px-4 py-3 sm:flex-row sm:items-center sm:px-5 ${
              paidRecoveryId
                ? "border-[#2A6F4E]/40 bg-[#EEF7F2] text-[#1E4F38]"
                : "border-[#B8873B]/35 bg-[#FDF8EE] text-[#172B4D]"
            }`}
          >
            <div className="flex items-center gap-2.5 text-xs font-semibold sm:text-sm">
              <CheckCircle2
                className={`h-4 w-4 shrink-0 ${
                  paidRecoveryId ? "text-[#2A6F4E]" : "text-[#B8873B]"
                }`}
                aria-hidden="true"
              />
              <span>
                {paidRecoveryId
                  ? locale === "ru"
                    ? "Оплата подтверждена! Ваш расширенный отчёт уже запущен и готов к просмотру."
                    : locale === "uk"
                      ? "Оплату підтверджено! Ваш розширений звіт вже запущено і готовий до перегляду."
                      : "Payment confirmed! Your unlocked deep research report is ready."
                  : locale === "ru"
                    ? "У вас есть сохранённый отчёт Roots Radar — можно вернуться к нему в один клик."
                    : locale === "uk"
                      ? "У вас є збережений звіт Roots Radar — можна повернутися до нього в один клік."
                      : "You have a saved Roots Radar report ready to resume."}
              </span>
            </div>
            <Link
              href={`/report/${encodeURIComponent(paidRecoveryId ?? savedReportId!)}`}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#172B4D] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1E3A68]"
            >
              <span>
                {locale === "ru"
                  ? "Открыть мой отчёт"
                  : locale === "uk"
                    ? "Відкрити мій звіт"
                    : "Open my report"}
              </span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        )}

        {/* 1. HERO SECTION */}
        <section className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-5 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#B8873B]/35 bg-[#FDF8EE] px-3.5 py-1 text-xs font-semibold text-[#8A6120]">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#B8873B]" aria-hidden="true" />
              <span>{t.hero.badge}</span>
            </div>

            <h1 className="text-[clamp(1.65rem,1.15rem+2.5vw,2.95rem)] font-extrabold leading-[1.12] tracking-tight text-[#172B4D]">
              {t.hero.title}
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              {t.hero.subtitle}
            </p>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
              <Link
                href="/tree"
                onClick={() =>
                  trackEvent("landing_cta_clicked", {
                    placement: "hero",
                    locale,
                  })
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-[#172B4D]/15 transition hover:bg-[#1E3A68] sm:text-base"
              >
                <span>{t.hero.primaryCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <a
                href="#countries"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-3.5 text-sm font-semibold text-[#172B4D] shadow-xs transition hover:border-[#172B4D]/40 hover:bg-stone-50"
              >
                <Award className="h-4 w-4 text-[#B8873B]" aria-hidden="true" />
                <span>{t.hero.secondaryCta}</span>
              </a>
            </div>

            <ul className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-xs text-slate-600">
              {t.hero.trustItems.map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-[#2A6F4E]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick 1-Ancestor Instant Check Widget */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#172B4D]/20 bg-white p-5 shadow-xl shadow-stone-900/5">
              <div className="mb-3 flex items-center justify-between gap-2 border-b border-stone-200/80 pb-3">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#172B4D]">
                  <Trees
                    className="h-4 w-4 shrink-0 text-[#B8873B]"
                    aria-hidden="true"
                  />
                  {qc.title}
                </span>
                <span className="shrink-0 rounded-full border border-[#2A6F4E]/30 bg-[#EEF7F2] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#1E4F38]">
                  {qc.badge}
                </span>
              </div>

              <p className="text-xs leading-relaxed text-slate-600">
                {qc.subtitle}
              </p>

              <form onSubmit={handleQuickSubmit} noValidate className="mt-3.5 space-y-3">
                <div>
                  <label
                    htmlFor="quick-surname"
                    className="mb-1 block text-xs font-semibold text-[#172B4D]"
                  >
                    {qc.surnameLabel}
                  </label>
                  <input
                    id="quick-surname"
                    type="text"
                    value={quickSurname}
                    onChange={(e) => {
                      setQuickSurname(e.target.value);
                      if (quickError) setQuickError(null);
                    }}
                    placeholder={qc.surnamePlaceholder}
                    className="roots-input w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-[#172B4D] placeholder-slate-400 focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#172B4D]/15"
                  />
                </div>

                <div className="grid grid-cols-[1fr_5.25rem] gap-2">
                  <div>
                    <label
                      htmlFor="quick-place"
                      className="mb-1 block text-xs font-semibold text-[#172B4D]"
                    >
                      {qc.placeLabel}
                    </label>
                    <input
                      id="quick-place"
                      type="text"
                      value={quickPlace}
                      onChange={(e) => {
                        setQuickPlace(e.target.value);
                        if (quickError) setQuickError(null);
                      }}
                      placeholder={qc.placePlaceholder}
                      className="roots-input w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-[#172B4D] placeholder-slate-400 focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#172B4D]/15"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="quick-year"
                      className="mb-1 block text-xs font-semibold text-slate-600"
                    >
                      {qc.yearLabel}
                    </label>
                    <input
                      id="quick-year"
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      value={quickYear}
                      onChange={(e) =>
                        setQuickYear(
                          e.target.value.replace(/[^\d]/g, "").slice(0, 4)
                        )
                      }
                      placeholder={qc.yearPlaceholder}
                      className="roots-input w-full rounded-xl border border-stone-300 bg-white px-2.5 py-2.5 text-sm text-[#172B4D] placeholder-slate-400 focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#172B4D]/15"
                    />
                  </div>
                </div>

                {/* Quick popular city chips */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {qc.popularCities.map((city) => (
                    <button
                      key={city}
                      type="button"
                      onClick={() => {
                        setQuickPlace(city);
                        if (quickError) setQuickError(null);
                      }}
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition ${
                        quickPlace.toLowerCase() === city.toLowerCase()
                          ? "border-[#172B4D] bg-[#172B4D] text-white"
                          : "border-stone-200 bg-[#F8F7F4] text-slate-600 hover:border-[#B8873B] hover:text-[#172B4D]"
                      }`}
                    >
                      {city}
                    </button>
                  ))}
                </div>

                {quickError && (
                  <p role="alert" className="text-xs font-medium text-rose-700">
                    {quickError}
                  </p>
                )}

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-[#172B4D]/15 transition hover:bg-[#1E3A68]"
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                  <span>{qc.submitBtn}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>

              <div className="mt-3 text-center">
                <Link
                  href="/tree"
                  onClick={() =>
                    trackEvent("landing_cta_clicked", {
                      placement: "quick_widget_full_tree",
                      locale,
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#8A6120] underline-offset-2 transition hover:text-[#172B4D] hover:underline"
                >
                  <span>{qc.fullTreeLink}</span>
                </Link>
              </div>

              {/* Compact Passport & Residency Benefits Preview */}
              <div className="mt-4 rounded-xl border border-[#2A6F4E]/25 bg-[#EEF7F2] p-3">
                <div className="flex flex-wrap gap-1.5">
                  {t.hero.preview.benefitsList.map((b) => {
                    const meta = COUNTRY_META[b.country];
                    return (
                      <span
                        key={b.country}
                        className="inline-flex items-center gap-1 rounded-lg border border-stone-200/80 bg-white px-2 py-1 text-[11px] font-semibold text-[#172B4D]"
                      >
                        <span>{meta.flag}</span>
                        <span>{b.label}</span>
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. ELIGIBLE COUNTRIES & CITIZEN BENEFITS */}
        <section
          id="countries"
          aria-labelledby="countries-heading"
          className="scroll-mt-20 space-y-6"
        >
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-[#8A6120]">
              {t.countries.eyebrow}
            </span>
            <h2
              id="countries-heading"
              className="mt-2 text-2xl font-extrabold text-[#172B4D] sm:text-3xl"
            >
              {t.countries.title}
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              {t.countries.subtitle}
            </p>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {t.countries.items.map((item) => {
              const meta = COUNTRY_META[item.country];
              return (
                <article
                  key={item.country}
                  className="flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-5 shadow-sm transition hover:border-[#B8873B]/60 hover:shadow-md"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.accent}`}
                      >
                        <span>{meta.flag}</span>
                        <span>{meta.names[locale]}</span>
                      </span>
                      <span className="rounded-full border border-[#2A6F4E]/25 bg-[#EEF7F2] px-2.5 py-0.5 text-[11px] font-semibold text-[#2A6F4E]">
                        {item.benefitBadge}
                      </span>
                    </div>

                    <h3 className="mt-3 text-base font-bold text-[#172B4D]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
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
              onClick={() =>
                trackEvent("landing_cta_clicked", {
                  placement: "countries",
                  locale,
                })
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#172B4D]/25 bg-white px-5 py-3 text-sm font-bold text-[#172B4D] shadow-xs transition hover:border-[#172B4D] hover:bg-[#172B4D] hover:text-white"
            >
              <span>{t.countries.cta}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* 3. PAIN POINTS SECTION */}
        <section aria-labelledby="pains-heading" className="space-y-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-rose-700">
              {t.pains.eyebrow}
            </span>
            <h2
              id="pains-heading"
              className="mt-2 text-2xl font-extrabold text-[#172B4D] sm:text-3xl"
            >
              {t.pains.title}
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              {t.pains.subtitle}
            </p>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {t.pains.items.map((item, idx) => {
              const Icon = PAIN_ICONS[idx];
              return (
                <article
                  key={item.title}
                  className="flex flex-col rounded-2xl border border-stone-200/90 bg-white p-5 shadow-sm"
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-700">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <span className="rounded-full border border-stone-200 bg-[#F8F7F4] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-600">
                      {item.tag}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#172B4D]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>

          <div className="rounded-2xl border border-[#B8873B]/35 bg-[#FDF8EE] px-5 py-4 text-center text-sm font-semibold text-[#172B4D] sm:text-base">
            {t.pains.bridgeBanner}
          </div>
        </section>

        {/* 4. HOW IT WORKS */}
        <section aria-labelledby="how-heading" className="space-y-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-[#8A6120]">
              {t.howItWorks.eyebrow}
            </span>
            <h2
              id="how-heading"
              className="mt-2 text-2xl font-extrabold text-[#172B4D] sm:text-3xl"
            >
              {t.howItWorks.title}
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {t.howItWorks.steps.map((s) => (
              <div
                key={s.step}
                className="rounded-2xl border border-stone-200/90 bg-white p-5 shadow-sm"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#172B4D] font-mono text-xs font-bold text-[#E6C587]">
                  {s.step}
                </span>
                <h3 className="mt-3 text-base font-bold text-[#172B4D] sm:text-lg">
                  {s.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {s.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 5. WHAT YOU DISCOVER */}
        <section
          id="report"
          aria-labelledby="sample-heading"
          className="scroll-mt-20 space-y-6"
        >
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-[#2A6F4E]">
              {t.sampleReport.eyebrow}
            </span>
            <h2
              id="sample-heading"
              className="mt-2 text-2xl font-extrabold text-[#172B4D] sm:text-3xl"
            >
              {t.sampleReport.title}
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              {t.sampleReport.subtitle}
            </p>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {t.sampleReport.highlights.map((item) => (
              <div
                key={item}
                className="flex items-center gap-2.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-xs font-medium text-[#172B4D] shadow-2xs sm:text-sm"
              >
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-[#2A6F4E]"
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
                  className="flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-5 shadow-sm"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.accent}`}
                      >
                        {meta.flag} {meta.names[locale]}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full border border-[#2A6F4E]/25 bg-[#EEF7F2] px-2.5 py-0.5 text-[11px] font-semibold text-[#2A6F4E]">
                          {card.benefitBadge}
                        </span>
                        <span className="rounded-md border border-stone-200 bg-[#F8F7F4] px-2 py-0.5 font-mono text-xs font-medium text-[#172B4D]">
                          {card.era}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-[#172B4D]">
                        {card.relativeName}
                      </h3>
                      <span className="text-[11px] text-slate-500">
                        {t.sampleReport.sampleBadge}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-[#2A6F4E]">
                      {card.relationLabel}
                    </p>

                    <div className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-600">
                      <MapPin
                        className="h-3.5 w-3.5 shrink-0 text-slate-400"
                        aria-hidden="true"
                      />
                      <span>{card.city}</span>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 border-t border-stone-200/80 pt-3 text-xs">
                    <div className="flex items-start gap-2 text-slate-600">
                      <GitBranch
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2A6F4E]"
                        aria-hidden="true"
                      />
                      <span>
                        <strong className="text-[#172B4D]">
                          {t.sampleReport.linkedLabel}:{" "}
                        </strong>
                        {card.linkedAncestor}
                      </span>
                    </div>

                    <div className="flex items-start gap-2 text-slate-600">
                      <Archive
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#172B4D]"
                        aria-hidden="true"
                      />
                      <span>
                        <strong className="text-[#172B4D]">
                          {t.sampleReport.archiveLabel}:{" "}
                        </strong>
                        {card.archiveSource}
                      </span>
                    </div>

                    <div className="rounded-lg border border-[#B8873B]/35 bg-[#FDF8EE] px-3 py-2 text-[11px] text-[#7A541C]">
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

          <p className="mx-auto max-w-2xl text-center text-xs leading-relaxed text-slate-500 sm:text-sm">
            {t.sampleReport.pricingNote}
          </p>
        </section>

        {/* 6. FAQ ACCORDION */}
        <section
          className="faq-accordion mx-auto max-w-3xl space-y-5"
          aria-labelledby="faq-heading"
        >
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-slate-500">
              {t.faq.eyebrow}
            </span>
            <h2
              id="faq-heading"
              className="mt-2 text-2xl font-extrabold text-[#172B4D] sm:text-3xl"
            >
              {t.faq.title}
            </h2>
          </div>

          <div className="space-y-2.5">
            {t.faq.items.map((item) => (
              <details
                key={item.question}
                className="group rounded-2xl border border-stone-200/90 bg-white px-4 py-3.5 shadow-2xs sm:px-5"
              >
                <summary className="flex cursor-pointer list-none items-center gap-3 text-sm font-semibold text-[#172B4D] select-none sm:text-base [&::-webkit-details-marker]:hidden [&::marker]:hidden">
                  <ChevronDown
                    className="h-4 w-4 shrink-0 -rotate-90 text-[#B8873B] transition-transform duration-200 group-open:rotate-0 motion-reduce:transition-none"
                    aria-hidden="true"
                  />
                  <span>{item.question}</span>
                </summary>
                <p className="mt-2.5 pl-7 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* 7. FINAL CTA (Diplomatic Navy showcase with Passport Gold CTA) */}
        <section className="rounded-2xl border border-[#172B4D] bg-[#172B4D] p-6 text-center shadow-xl shadow-[#172B4D]/15 sm:p-10">
          <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
            {t.finalCta.title}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-200 sm:text-base">
            {t.finalCta.subtitle}
          </p>
          <div className="mt-6">
            <Link
              href="/tree"
              onClick={() =>
                trackEvent("landing_cta_clicked", {
                  placement: "final",
                  locale,
                })
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D4A754] px-7 py-4 text-sm font-bold text-[#10203B] shadow-md transition hover:bg-[#DFB76B] sm:text-base"
            >
              <span>{t.finalCta.button}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter
        locale={locale}
        disclaimer={t.disclaimer}
        extraBottomPadding
      />

      {/* Sticky mobile bottom CTA */}
      <div className="safe-bottom-bar fixed inset-x-0 bottom-0 z-20 border-t border-stone-200 bg-[#F8F7F4]/95 pt-2.5 backdrop-blur-md md:hidden">
        <Link
          href="/tree"
          onClick={() =>
            trackEvent("landing_cta_clicked", {
              placement: "sticky_mobile",
              locale,
            })
          }
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#1E3A68]"
        >
          <span>{t.finalCta.stickyMobileCta}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
