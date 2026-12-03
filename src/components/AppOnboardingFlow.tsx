"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  Globe2,
  GraduationCap,
  HelpCircle,
  IdCard,
  ListChecks,
  MapPin,
  Plane,
  Search,
  ShieldCheck,
  Sparkles,
  Trees,
  UserCheck,
  Zap,
} from "lucide-react";
import { trackEvent } from "@/lib/analytics/track";
import { LANDING_TRANSLATIONS } from "@/lib/i18n/landingTranslations";
import {
  BENEFIT_SHOWCASE_COUNTRIES,
  ONBOARDING_TRANSLATIONS,
} from "@/lib/i18n/onboardingTranslations";
import { COUNTRY_META } from "@/lib/i18n/translations";
import type { PersonRelation } from "@/lib/tree/treeTypes";
import type { Locale } from "@/lib/types";

type OnboardingStep =
  | "goal"
  | "benefits_ask"
  | "benefits_show"
  | "entry_mode"
  | "quick_1"
  | "quick_2"
  | "quick_3";

const STEP_TO_URL_PARAM: Record<OnboardingStep, string | null> = {
  goal: null,
  benefits_ask: "benefits",
  benefits_show: "benefits-info",
  entry_mode: "mode",
  quick_1: "quick-1",
  quick_2: "quick-2",
  quick_3: "quick-3",
};

const URL_PARAM_TO_STEP: Record<string, OnboardingStep> = {
  benefits: "benefits_ask",
  "benefits-info": "benefits_show",
  mode: "entry_mode",
  "quick-1": "quick_1",
  "quick-2": "quick_2",
  "quick-3": "quick_3",
};

function readOnboardingStepFromUrl(): OnboardingStep {
  if (typeof window === "undefined") return "goal";
  const raw = new URLSearchParams(window.location.search).get("step");
  if (raw && raw in URL_PARAM_TO_STEP) {
    return URL_PARAM_TO_STEP[raw];
  }
  return "goal";
}

function buildOnboardingUrl(nextStep: OnboardingStep): string {
  const params = new URLSearchParams(window.location.search);
  const slug = STEP_TO_URL_PARAM[nextStep];
  if (slug) {
    params.set("step", slug);
  } else {
    params.delete("step");
  }
  const qs = params.toString();
  return qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
}

const BENEFIT_ICONS = [Globe2, Plane, GraduationCap, ShieldCheck] as const;

interface AppOnboardingFlowProps {
  locale: Locale;
}

export function AppOnboardingFlow({ locale }: AppOnboardingFlowProps) {
  const router = useRouter();
  const t = ONBOARDING_TRANSLATIONS[locale];
  const faq = LANDING_TRANSLATIONS[locale].faq;

  const [step, setStep] = useState<OnboardingStep>("goal");
  const [knowsBenefits, setKnowsBenefits] = useState<boolean | undefined>(
    undefined
  );

  // Quick 1-ancestor 3-step wizard state
  const [quickRole, setQuickRole] = useState<PersonRelation>("maternal_gm");
  const [quickLastName, setQuickLastName] = useState("");
  const [quickFirstName, setQuickFirstName] = useState("");
  const [quickPatronymic, setQuickPatronymic] = useState("");
  const [quickPlace, setQuickPlace] = useState("");
  const [quickYear, setQuickYear] = useState("");
  const [stepError, setStepError] = useState<string | null>(null);

  const stepHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const lastNameInputRef = useRef<HTMLInputElement | null>(null);
  const patronymicInputRef = useRef<HTMLInputElement | null>(null);
  const placeInputRef = useRef<HTMLInputElement | null>(null);
  const historyDepthRef = useRef(0);

  // Hydrate initial step from URL (?step=...) & sync with browser Back/Forward
  useEffect(() => {
    const syncFromUrl = () => {
      const urlStep = readOnboardingStepFromUrl();
      setStepError(null);
      setStep(urlStep);
    };

    syncFromUrl();
    const onPopState = () => {
      historyDepthRef.current = Math.max(0, historyDepthRef.current - 1);
      syncFromUrl();
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigateToStep = (nextStep: OnboardingStep) => {
    setStepError(null);
    if (typeof window !== "undefined") {
      const nextUrl = buildOnboardingUrl(nextStep);
      const currentUrl = `${window.location.pathname}${window.location.search}`;
      if (nextUrl !== currentUrl) {
        window.history.pushState({ rrOnboardingStep: nextStep }, "", nextUrl);
        historyDepthRef.current += 1;
      }
    }
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const navigateBackTo = (fallbackStep: OnboardingStep) => {
    setStepError(null);
    if (typeof window !== "undefined" && historyDepthRef.current > 0) {
      window.history.back();
      return;
    }
    if (typeof window !== "undefined") {
      const nextUrl = buildOnboardingUrl(fallbackStep);
      window.history.replaceState(
        { rrOnboardingStep: fallbackStep },
        "",
        nextUrl
      );
    }
    setStep(fallbackStep);
  };

  // Manage focus smoothly on step transitions (WCAG multi-step best practice)
  useEffect(() => {
    if (step === "goal") return;
    const timer = window.setTimeout(() => {
      if (step === "quick_1") {
        lastNameInputRef.current?.focus();
      } else if (step === "quick_2") {
        patronymicInputRef.current?.focus();
      } else if (step === "quick_3") {
        placeInputRef.current?.focus();
      } else {
        stepHeadingRef.current?.focus();
      }
    }, 40);
    return () => window.clearTimeout(timer);
  }, [step]);

  const activeRoleLabel =
    t.quickWizard.roles.find((r) => r.id === quickRole)?.label ??
    t.quickWizard.roles[0].label;

  const liveProfileSummary = [
    quickFirstName.trim(),
    quickPatronymic.trim(),
    quickLastName.trim(),
  ]
    .filter(Boolean)
    .join(" ");

  const livePlaceSummary = [quickPlace.trim(), quickYear.trim()]
    .filter(Boolean)
    .join(", ");

  const handleChooseCitizenship = () => {
    trackEvent("onboarding_intent_selected", {
      locale,
      intent: "citizenship",
    });
    navigateToStep("benefits_ask");
  };

  const handleChooseGenealogy = () => {
    trackEvent("onboarding_intent_selected", {
      locale,
      intent: "genealogy",
    });
    router.push("/tree?intent=genealogy&mode=tree", { scroll: true });
  };

  const handleBenefitsAnswer = (knows: boolean) => {
    setKnowsBenefits(knows);
    trackEvent("citizenship_benefits_answered", {
      locale,
      knowsBenefits: knows,
    });
    if (knows) {
      navigateToStep("entry_mode");
    } else {
      trackEvent("citizenship_benefits_viewed", { locale });
      navigateToStep("benefits_show");
    }
  };

  const handleChooseEntryMode = (mode: "quick" | "wizard") => {
    trackEvent("citizenship_entry_mode_selected", {
      locale,
      entryMode: mode,
      knowsBenefits,
    });
    if (mode === "quick") {
      navigateToStep("quick_1");
    } else {
      const params = new URLSearchParams({
        intent: "citizenship",
        mode: "wizard",
      });
      if (typeof knowsBenefits === "boolean") {
        params.set("knowsBenefits", knowsBenefits ? "1" : "0");
      }
      router.push(`/tree?${params.toString()}`, { scroll: true });
    }
  };

  const handleQuickStep1Next = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickLastName.trim() && !quickFirstName.trim()) {
      setStepError(t.quickWizard.step1Error);
      lastNameInputRef.current?.focus();
      return;
    }
    trackEvent("quick_step_completed", {
      locale,
      step: 1,
      relation: quickRole,
      hasLastName: Boolean(quickLastName.trim()),
      hasFirstName: Boolean(quickFirstName.trim()),
    });
    navigateToStep("quick_2");
  };

  const handleQuickStep2Next = (skipped = false) => {
    const val = skipped ? "" : quickPatronymic.trim();
    if (skipped) setQuickPatronymic("");
    trackEvent("quick_step_completed", {
      locale,
      step: 2,
      hasPatronymic: Boolean(val),
      skipped,
    });
    navigateToStep("quick_3");
  };

  const launchQuickSearch = (skipPlaceAndYear = false) => {
    const lastName = quickLastName.trim();
    const firstName = quickFirstName.trim();
    const middleName = quickPatronymic.trim();
    const place = skipPlaceAndYear ? "" : quickPlace.trim();
    const year = skipPlaceAndYear ? "" : quickYear.trim();

    trackEvent("quick_step_completed", {
      locale,
      step: 3,
      hasBirthPlace: Boolean(place),
      hasBirthYear: Boolean(year),
      skipped: skipPlaceAndYear,
    });

    const params = new URLSearchParams({
      quick: "1",
      intent: "citizenship",
      mode: "quick",
      relation: quickRole,
    });
    if (lastName) params.set("surname", lastName);
    if (firstName) params.set("firstName", firstName);
    if (middleName) params.set("middleName", middleName);
    if (place) params.set("place", place);
    if (year) params.set("year", year);
    if (typeof knowsBenefits === "boolean") {
      params.set("knowsBenefits", knowsBenefits ? "1" : "0");
    }

    router.push(`/tree?${params.toString()}`, { scroll: true });
  };

  const handleQuickStep3Submit = (e: React.FormEvent) => {
    e.preventDefault();
    launchQuickSearch(false);
  };

  const quickStepNumber =
    step === "quick_1" ? 1 : step === "quick_2" ? 2 : step === "quick_3" ? 3 : 0;

  const endowedProgressPct =
    step === "benefits_ask"
      ? 25
      : step === "benefits_show"
        ? 38
        : step === "entry_mode"
          ? 52
          : step === "quick_1"
            ? 68
            : step === "quick_2"
              ? 84
              : step === "quick_3"
                ? 95
                : 0;

  const progressAriaLabel =
    locale === "ru"
      ? `Прогресс проверки корней: ${endowedProgressPct}%`
      : locale === "uk"
        ? `Прогрес перевірки коріння: ${endowedProgressPct}%`
        : `Roots check progress: ${endowedProgressPct}%`;

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8">
      {/* Endowed Progress Bar for Guided Citizenship Flow */}
      {step !== "goal" && (
        <div className="mx-auto max-w-2xl space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
            <span>
              {locale === "ru"
                ? "Подготовка проверки корней"
                : locale === "uk"
                  ? "Підготовка перевірки коріння"
                  : "Preparing your roots check"}
            </span>
            <span className="font-mono text-[#172B4D]">
              {endowedProgressPct}%
            </span>
          </div>
          <progress
            className="roots-progress block h-1.5 w-full"
            max={100}
            value={endowedProgressPct}
            aria-label={progressAriaLabel}
          />
        </div>
      )}
      {/* STEP 1: APP WELCOME — 2 CLEAR ROOT GOALS */}
      {step === "goal" && (
        <section className="space-y-6">
          <div className="mx-auto max-w-2xl text-center">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#B8873B]/35 bg-[#FDF8EE] px-3.5 py-1 text-xs font-semibold text-[#8A6120]">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#B8873B]" aria-hidden="true" />
              <span>{t.welcome.badge}</span>
            </div>
            <h1 className="text-[clamp(1.65rem,1.2rem+2.2vw,2.65rem)] font-extrabold leading-[1.14] tracking-tight text-[#172B4D]">
              {t.welcome.title}
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
              {t.welcome.subtitle}
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-center text-xs font-bold uppercase tracking-widest text-[#8A6120]">
              {t.welcome.questionLabel}
            </p>

            <div className="grid gap-4 md:grid-cols-2">
              {/* Goal 1: Citizenship & Residency */}
              <button
                type="button"
                onClick={handleChooseCitizenship}
                className="group flex flex-col justify-between rounded-2xl border-2 border-[#172B4D]/20 bg-white p-5 text-left shadow-md shadow-stone-900/5 transition hover:border-[#172B4D] hover:shadow-xl sm:p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2A6F4E]/30 bg-[#EEF7F2] px-3 py-1 text-[11px] font-bold text-[#1E4F38]">
                      <Award className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.welcome.citizenshipCard.badge}
                    </span>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#172B4D] text-[#E4B865] transition group-hover:scale-105">
                      <IdCard className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>

                  <h2 className="mt-4 text-xl font-extrabold text-[#172B4D] sm:text-2xl">
                    {t.welcome.citizenshipCard.title}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {t.welcome.citizenshipCard.description}
                  </p>

                  <ul className="mt-4 space-y-2 border-t border-stone-100 pt-3.5">
                    {t.welcome.citizenshipCard.bullets.map((b) => (
                      <li
                        key={b}
                        className="flex items-start gap-2 text-xs text-slate-700"
                      >
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#2A6F4E]"
                          aria-hidden="true"
                        />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-4 py-3 text-sm font-bold text-white shadow-sm transition group-hover:bg-[#1E3A68]">
                  <span>{t.welcome.citizenshipCard.cta}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </div>
              </button>

              {/* Goal 2: Genealogy & Family History */}
              <button
                type="button"
                onClick={handleChooseGenealogy}
                className="group flex flex-col justify-between rounded-2xl border-2 border-[#B8873B]/35 bg-white p-5 text-left shadow-md shadow-stone-900/5 transition hover:border-[#B8873B] hover:shadow-xl sm:p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B8873B]/35 bg-[#FDF8EE] px-3 py-1 text-[11px] font-bold text-[#8A6120]">
                      <Trees className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.welcome.genealogyCard.badge}
                    </span>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FDF8EE] text-[#8A6120] border border-[#B8873B]/30 transition group-hover:scale-105">
                      <Trees className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>

                  <h2 className="mt-4 text-xl font-extrabold text-[#172B4D] sm:text-2xl">
                    {t.welcome.genealogyCard.title}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {t.welcome.genealogyCard.description}
                  </p>

                  <ul className="mt-4 space-y-2 border-t border-stone-100 pt-3.5">
                    {t.welcome.genealogyCard.bullets.map((b) => (
                      <li
                        key={b}
                        className="flex items-start gap-2 text-xs text-slate-700"
                      >
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#B8873B]"
                          aria-hidden="true"
                        />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-[#172B4D] bg-white px-4 py-3 text-sm font-bold text-[#172B4D] transition group-hover:bg-[#172B4D] group-hover:text-white">
                  <span>{t.welcome.genealogyCard.cta}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </div>
              </button>
            </div>
          </div>

          {/* Compact Trust Strip */}
          <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-600">
            {t.welcome.trustStrip.map((item) => (
              <li key={item} className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-[#2A6F4E]"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {/* Concrete 5-Second Free Result Example Strip */}
          <div className="mx-auto flex max-w-2xl items-start gap-2.5 rounded-xl border border-[#2A6F4E]/25 bg-white/90 px-4 py-3 text-xs shadow-2xs sm:items-center">
            <MapPin
              className="mt-0.5 h-4 w-4 shrink-0 text-[#2A6F4E] sm:mt-0"
              aria-hidden="true"
            />
            <p className="leading-relaxed text-slate-600">
              <strong className="font-bold text-[#172B4D]">
                {t.welcome.sampleResultLabel}{" "}
              </strong>
              <span>{t.welcome.sampleResultText}</span>
            </p>
          </div>

          {/* Collapsible FAQ via native <details> (Content-First Noise Reduction) */}
          <div className="mx-auto max-w-2xl pt-2">
            <details className="group rounded-2xl border border-stone-200 bg-white/80 px-4 py-3 shadow-2xs sm:px-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-xs font-bold text-[#172B4D] select-none sm:text-sm [&::-webkit-details-marker]:hidden [&::marker]:hidden">
                <span className="inline-flex items-center gap-2">
                  <HelpCircle className="h-4 w-4 text-[#B8873B]" aria-hidden="true" />
                  <span>{t.welcome.faqToggleLabel}</span>
                </span>
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <div className="mt-3 space-y-3 border-t border-stone-200 pt-3">
                {faq.items.map((item) => (
                  <div key={item.question} className="space-y-1">
                    <h3 className="text-xs font-bold text-[#172B4D] sm:text-sm">
                      {item.question}
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-600">
                      {item.answer}
                    </p>
                  </div>
                ))}
              </div>
            </details>
          </div>
        </section>
      )}

      {/* STEP 2 (CITIZENSHIP): DO YOU KNOW THE BENEFITS? */}
      {step === "benefits_ask" && (
        <section className="mx-auto max-w-2xl rounded-2xl border border-stone-200 bg-white p-5 shadow-lg shadow-stone-900/5 sm:p-8">
          <button
            type="button"
            onClick={() => navigateBackTo("goal")}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-[#172B4D]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.backBtn}</span>
          </button>

          <div className="mt-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2A6F4E]/30 bg-[#EEF7F2] px-3 py-1 text-[11px] font-bold text-[#1E4F38]">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              {t.benefitsQuestion.stepLabel}
            </span>

            <h1
              ref={stepHeadingRef}
              tabIndex={-1}
              className="mt-3 text-xl font-extrabold leading-snug text-[#172B4D] focus:outline-none sm:text-2xl"
            >
              {t.benefitsQuestion.title}
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
              {t.benefitsQuestion.subtitle}
            </p>
          </div>

          <div className="mt-6 grid gap-3">
            <button
              type="button"
              onClick={() => handleBenefitsAnswer(false)}
              className="group flex min-h-14 items-center justify-between gap-3 rounded-2xl border-2 border-[#B8873B]/50 bg-[#FDF8EE]/60 p-4 text-left transition hover:border-[#172B4D] hover:bg-[#FDF8EE]"
            >
              <div>
                <div className="text-sm font-bold text-[#172B4D] sm:text-base">
                  {t.benefitsQuestion.noBtnTitle}
                </div>
                <div className="mt-0.5 text-xs text-slate-600">
                  {t.benefitsQuestion.noBtnSub}
                </div>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-[#8A6120] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => handleBenefitsAnswer(true)}
              className="group flex min-h-14 items-center justify-between gap-3 rounded-2xl border-2 border-stone-200 bg-white p-4 text-left transition hover:border-[#172B4D] hover:bg-[#F8F7F4]"
            >
              <div>
                <div className="text-sm font-bold text-[#172B4D] sm:text-base">
                  {t.benefitsQuestion.yesBtnTitle}
                </div>
                <div className="mt-0.5 text-xs text-slate-600">
                  {t.benefitsQuestion.yesBtnSub}
                </div>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#172B4D]" aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {/* STEP 2B (CITIZENSHIP): BENEFITS SHOWCASE */}
      {step === "benefits_show" && (
        <section className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-stone-200 bg-white p-5 shadow-lg shadow-stone-900/5 sm:p-8">
          <button
            type="button"
            onClick={() => navigateBackTo("benefits_ask")}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-[#172B4D]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.backBtn}</span>
          </button>

          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B8873B]/35 bg-[#FDF8EE] px-3 py-1 text-[11px] font-bold text-[#8A6120]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {t.benefitsShowcase.stepLabel}
            </span>
            <h1
              ref={stepHeadingRef}
              tabIndex={-1}
              className="mt-3 text-xl font-extrabold text-[#172B4D] focus:outline-none sm:text-2xl"
            >
              {t.benefitsShowcase.title}
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
              {t.benefitsShowcase.subtitle}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {t.benefitsShowcase.cards.map((card, idx) => {
              const Icon = BENEFIT_ICONS[idx];
              return (
                <div
                  key={card.id}
                  className="rounded-xl border border-stone-200 bg-[#F8F7F4] p-4"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#172B4D] text-[#E4B865]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <h2 className="text-sm font-bold text-[#172B4D]">
                      {card.title}
                    </h2>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {card.description}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="space-y-3 border-t border-stone-200 pt-5">
            <div>
              <h2 className="text-sm font-bold text-[#172B4D] sm:text-base">
                {t.benefitsShowcase.countriesHeading}
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                {t.benefitsShowcase.countriesSub}
              </p>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {BENEFIT_SHOWCASE_COUNTRIES.map((item) => {
                const meta = COUNTRY_META[item.code];
                return (
                  <div
                    key={item.code}
                    className="rounded-xl border border-stone-200 bg-white p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${meta.accent}`}
                      >
                        {meta.flag} {meta.names[locale]}
                      </span>
                    </div>
                    <div className="mt-1.5 text-[11px] font-bold text-[#2A6F4E]">
                      {item.badge[locale]}
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-slate-600">
                      {item.shortDesc[locale]}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigateToStep("entry_mode")}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-[#172B4D]/15 transition hover:bg-[#1E3A68] sm:text-base"
          >
            <span>{t.benefitsShowcase.cta}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </section>
      )}

      {/* STEP 3 (CITIZENSHIP): QUICK 1-ANCESTOR VS STEP-BY-STEP FAMILY WIZARD */}
      {step === "entry_mode" && (
        <section className="mx-auto max-w-3xl space-y-5 rounded-2xl border border-stone-200 bg-white p-5 shadow-lg shadow-stone-900/5 sm:p-8">
          <button
            type="button"
            onClick={() =>
              navigateBackTo(
                knowsBenefits === false ? "benefits_show" : "benefits_ask"
              )
            }
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-[#172B4D]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.backBtn}</span>
          </button>

          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2A6F4E]/30 bg-[#EEF7F2] px-3 py-1 text-[11px] font-bold text-[#1E4F38]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {t.entryModeChoice.stepLabel}
            </span>
            <h1
              ref={stepHeadingRef}
              tabIndex={-1}
              className="mt-3 text-xl font-extrabold text-[#172B4D] focus:outline-none sm:text-2xl"
            >
              {t.entryModeChoice.title}
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
              {t.entryModeChoice.subtitle}
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {/* Quick 1-Ancestor 3-step micro-wizard */}
            <button
              type="button"
              onClick={() => handleChooseEntryMode("quick")}
              className="group flex flex-col justify-between rounded-2xl border-2 border-[#B8873B]/45 bg-[#FDF8EE]/40 p-5 text-left transition hover:border-[#172B4D] hover:bg-white hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#B8873B]/40 bg-[#FDF8EE] px-2.5 py-0.5 text-[11px] font-bold text-[#8A6120]">
                    <Zap className="h-3 w-3" aria-hidden="true" />
                    {t.entryModeChoice.quickCard.badge}
                  </span>
                </div>
                <h2 className="mt-3 text-lg font-extrabold text-[#172B4D]">
                  {t.entryModeChoice.quickCard.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {t.entryModeChoice.quickCard.description}
                </p>
              </div>
              <div className="mt-5 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-4 py-3 text-sm font-bold text-white transition group-hover:bg-[#1E3A68]">
                <span>{t.entryModeChoice.quickCard.cta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </div>
            </button>

            {/* Step-by-step Mobile Family Wizard */}
            <button
              type="button"
              onClick={() => handleChooseEntryMode("wizard")}
              className="group flex flex-col justify-between rounded-2xl border-2 border-stone-200 bg-white p-5 text-left transition hover:border-[#172B4D] hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#2A6F4E]/30 bg-[#EEF7F2] px-2.5 py-0.5 text-[11px] font-bold text-[#1E4F38]">
                    <ListChecks className="h-3 w-3" aria-hidden="true" />
                    {t.entryModeChoice.wizardCard.badge}
                  </span>
                </div>
                <h2 className="mt-3 text-lg font-extrabold text-[#172B4D]">
                  {t.entryModeChoice.wizardCard.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {t.entryModeChoice.wizardCard.description}
                </p>
              </div>
              <div className="mt-5 flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-[#172B4D] bg-white px-4 py-3 text-sm font-bold text-[#172B4D] transition group-hover:bg-[#172B4D] group-hover:text-white">
                <span>{t.entryModeChoice.wizardCard.cta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </div>
            </button>
          </div>
        </section>
      )}

      {/* QUICK 1-ANCESTOR 3-STEP MICRO-WIZARD */}
      {quickStepNumber > 0 && (
        <section className="mx-auto max-w-2xl space-y-5 rounded-2xl border border-stone-200 bg-white p-5 shadow-lg shadow-stone-900/5 sm:p-8">
          {/* Top navigation & progress */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  if (step === "quick_1") navigateBackTo("entry_mode");
                  else if (step === "quick_2") navigateBackTo("quick_1");
                  else if (step === "quick_3") navigateBackTo("quick_2");
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-[#172B4D]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.backBtn}</span>
              </button>

              <span className="font-mono text-xs font-bold text-[#8A6120]">
                {t.quickWizard.stepCounter(quickStepNumber, 3)}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className={`h-1.5 rounded-full transition-colors ${
                    n <= quickStepNumber ? "bg-[#172B4D]" : "bg-stone-200"
                  }`}
                />
              ))}
            </div>

            {/* Live Ancestor Dossier Badge */}
            {(liveProfileSummary || livePlaceSummary) && (
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#2A6F4E]/25 bg-[#EEF7F2]/70 px-3.5 py-2 text-xs">
                <UserCheck
                  className="h-4 w-4 shrink-0 text-[#2A6F4E]"
                  aria-hidden="true"
                />
                <span className="font-semibold text-[#1E4F38]">
                  {activeRoleLabel}:
                </span>
                <span className="font-bold text-[#172B4D]">
                  {liveProfileSummary || "…"}
                </span>
                {livePlaceSummary && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600">
                    <MapPin className="h-3 w-3 text-[#B8873B]" aria-hidden="true" />
                    {livePlaceSummary}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* QUICK STEP 1: Role + Surname & First Name */}
          {step === "quick_1" && (
            <form onSubmit={handleQuickStep1Next} noValidate className="space-y-5">
              <div>
                <h1
                  ref={stepHeadingRef}
                  tabIndex={-1}
                  className="text-xl font-extrabold text-[#172B4D] focus:outline-none sm:text-2xl"
                >
                  {t.quickWizard.step1Title}
                </h1>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {t.quickWizard.step1Sub}
                </p>
              </div>

              <fieldset className="space-y-2">
                <legend className="text-xs font-bold text-[#172B4D]">
                  {t.quickWizard.rolePrompt}
                </legend>
                <div className="flex flex-wrap gap-1.5">
                  {t.quickWizard.roles.map((r) => {
                    const active = quickRole === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setQuickRole(r.id)}
                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                          active
                            ? "border-[#172B4D] bg-[#172B4D] text-white shadow-xs"
                            : "border-stone-200 bg-[#F8F7F4] text-slate-700 hover:border-[#B8873B] hover:text-[#172B4D]"
                        }`}
                      >
                        {r.label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div className="space-y-3.5">
                <div>
                  <label
                    htmlFor="quick-step-lastname"
                    className="mb-1.5 block text-xs font-bold text-[#172B4D] sm:text-sm"
                  >
                    {t.quickWizard.lastNameLabel}
                  </label>
                  <input
                    ref={lastNameInputRef}
                    id="quick-step-lastname"
                    name="lastName"
                    type="text"
                    autoComplete="off"
                    enterKeyHint="next"
                    value={quickLastName}
                    aria-invalid={stepError ? "true" : undefined}
                    onChange={(e) => {
                      setQuickLastName(e.target.value);
                      if (stepError) setStepError(null);
                    }}
                    placeholder={t.quickWizard.lastNamePlaceholder}
                    className={`roots-input min-h-12 w-full rounded-xl border bg-white px-3.5 py-2.5 text-base text-[#172B4D] placeholder-slate-400 focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#172B4D]/15 ${
                      stepError ? "border-rose-500" : "border-stone-300"
                    }`}
                  />
                  <p className="mt-1 text-[11px] text-slate-500">
                    {t.quickWizard.lastNameHint}
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="quick-step-firstname"
                    className="mb-1.5 block text-xs font-bold text-slate-700 sm:text-sm"
                  >
                    {t.quickWizard.firstNameLabel}
                  </label>
                  <input
                    id="quick-step-firstname"
                    name="firstName"
                    type="text"
                    autoComplete="off"
                    enterKeyHint="next"
                    value={quickFirstName}
                    onChange={(e) => {
                      setQuickFirstName(e.target.value);
                      if (stepError) setStepError(null);
                    }}
                    placeholder={t.quickWizard.firstNamePlaceholder}
                    className="roots-input min-h-12 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-base text-[#172B4D] placeholder-slate-400 focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#172B4D]/15"
                  />
                </div>
              </div>

              {stepError && (
                <p role="alert" className="text-xs font-semibold text-rose-700">
                  {stepError}
                </p>
              )}

              <button
                type="submit"
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-[#172B4D]/15 transition hover:bg-[#1E3A68] sm:text-base"
              >
                <span>{t.nextBtn}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => handleChooseEntryMode("wizard")}
                  className="text-xs font-semibold text-[#8A6120] underline-offset-2 hover:text-[#172B4D] hover:underline"
                >
                  {t.quickWizard.switchToFullWizard}
                </button>
              </div>
            </form>
          )}

          {/* QUICK STEP 2: Patronymic? */}
          {step === "quick_2" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleQuickStep2Next(false);
              }}
              noValidate
              className="space-y-5"
            >
              <div>
                <h1
                  ref={stepHeadingRef}
                  tabIndex={-1}
                  className="text-xl font-extrabold text-[#172B4D] focus:outline-none sm:text-2xl"
                >
                  {t.quickWizard.step2Title}
                </h1>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {t.quickWizard.step2Sub}
                </p>
              </div>

              <div>
                <label
                  htmlFor="quick-step-patronymic"
                  className="mb-1.5 block text-xs font-bold text-[#172B4D] sm:text-sm"
                >
                  {t.quickWizard.patronymicLabel}
                </label>
                <input
                  ref={patronymicInputRef}
                  id="quick-step-patronymic"
                  name="middleName"
                  type="text"
                  autoComplete="off"
                  enterKeyHint="next"
                  value={quickPatronymic}
                  onChange={(e) => setQuickPatronymic(e.target.value)}
                  placeholder={t.quickWizard.patronymicPlaceholder}
                  className="roots-input min-h-12 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-base text-[#172B4D] placeholder-slate-400 focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#172B4D]/15"
                />
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => handleQuickStep2Next(true)}
                  className="flex min-h-12 items-center justify-center rounded-xl border border-stone-300 bg-[#F8F7F4] px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-[#172B4D] hover:bg-white hover:text-[#172B4D]"
                >
                  {t.quickWizard.step2SkipBtn}
                </button>
                <button
                  type="submit"
                  className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-5 py-3 text-sm font-bold text-white shadow-md shadow-[#172B4D]/15 transition hover:bg-[#1E3A68]"
                >
                  <span>{t.nextBtn}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </form>
          )}

          {/* QUICK STEP 3: Birthplace & Birth Year? */}
          {step === "quick_3" && (
            <form onSubmit={handleQuickStep3Submit} noValidate className="space-y-5">
              <div>
                <h1
                  ref={stepHeadingRef}
                  tabIndex={-1}
                  className="text-xl font-extrabold text-[#172B4D] focus:outline-none sm:text-2xl"
                >
                  {t.quickWizard.step3Title}
                </h1>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {t.quickWizard.step3Sub}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-[1fr_7.5rem]">
                <div>
                  <label
                    htmlFor="quick-step-place"
                    className="mb-1.5 block text-xs font-bold text-[#172B4D] sm:text-sm"
                  >
                    {t.quickWizard.birthPlaceLabel}
                  </label>
                  <input
                    ref={placeInputRef}
                    id="quick-step-place"
                    name="birthPlace"
                    type="text"
                    autoComplete="off"
                    enterKeyHint="next"
                    value={quickPlace}
                    onChange={(e) => setQuickPlace(e.target.value)}
                    placeholder={t.quickWizard.birthPlacePlaceholder}
                    className="roots-input min-h-12 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-base text-[#172B4D] placeholder-slate-400 focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#172B4D]/15"
                  />
                </div>
                <div>
                  <label
                    htmlFor="quick-step-year"
                    className="mb-1.5 block text-xs font-bold text-slate-700 sm:text-sm"
                  >
                    {t.quickWizard.birthYearLabel}
                  </label>
                  <input
                    id="quick-step-year"
                    name="birthYear"
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    autoComplete="off"
                    enterKeyHint="done"
                    value={quickYear}
                    onChange={(e) =>
                      setQuickYear(
                        e.target.value.replace(/[^\d]/g, "").slice(0, 4)
                      )
                    }
                    placeholder={t.quickWizard.birthYearPlaceholder}
                    className="roots-input min-h-12 w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-base text-[#172B4D] placeholder-slate-400 focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#172B4D]/15"
                  />
                </div>
              </div>

              {/* Popular city chips */}
              <div className="flex flex-wrap gap-1.5">
                {t.quickWizard.popularCities.map((city) => {
                  const active = quickPlace.toLowerCase() === city.toLowerCase();
                  return (
                    <button
                      key={city}
                      type="button"
                      onClick={() => setQuickPlace(city)}
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                        active
                          ? "border-[#172B4D] bg-[#172B4D] text-white"
                          : "border-stone-200 bg-[#F8F7F4] text-slate-600 hover:border-[#B8873B] hover:text-[#172B4D]"
                      }`}
                    >
                      {city}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2.5">
                <button
                  type="submit"
                  className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-[#172B4D]/15 transition hover:bg-[#1E3A68] sm:text-base"
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                  <span>{t.quickWizard.submitBtn}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                {!quickPlace.trim() && !quickYear.trim() && (
                  <button
                    type="button"
                    onClick={() => launchQuickSearch(true)}
                    className="flex min-h-11 w-full items-center justify-center rounded-xl border border-stone-200 bg-[#F8F7F4] px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-[#172B4D] hover:text-[#172B4D]"
                  >
                    {t.quickWizard.skipAndSearchBtn}
                  </button>
                )}
              </div>

              <div className="text-center">
                <Link
                  href="/tree?intent=citizenship&mode=wizard"
                  className="text-xs font-semibold text-[#8A6120] underline-offset-2 hover:text-[#172B4D] hover:underline"
                >
                  {t.quickWizard.switchToFullWizard}
                </Link>
              </div>
            </form>
          )}
        </section>
      )}
    </div>
  );
}
