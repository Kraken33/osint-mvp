"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  Trees,
} from "lucide-react";
import { Header } from "@/components/Header";
import { useLocale } from "@/components/LocaleProvider";
import { SiteFooter } from "@/components/SiteFooter";
import { trackEvent } from "@/lib/analytics/track";
import { LANDING_TRANSLATIONS } from "@/lib/i18n/landingTranslations";
import { TREE_TRANSLATIONS } from "@/lib/i18n/treeTranslations";
import {
  clearPendingCheckout,
  readLastReportId,
  readPendingCheckout,
} from "@/lib/payments/startCheckout";
import { ROUTES } from "@/lib/routes";
import type { Locale } from "@/lib/types";

interface HubCopy {
  badge: string;
  h1: string;
  subtitle: string;
  citizenship: {
    badge: string;
    title: string;
    desc: string;
    bullets: string[];
    primaryCta: string;
    secondaryCta: string;
  };
  genealogy: {
    badge: string;
    title: string;
    desc: string;
    bullets: string[];
    primaryCta: string;
    secondaryCta: string;
  };
  trustStrip: string[];
  faqHeading: string;
}

const HUB_COPY: Record<Locale, HubCopy> = {
  ru: {
    badge: "Два специализированных инструмента • Бесплатный старт",
    h1: "Архивный поиск корней: гражданство ЕС или генеалогическое дерево",
    subtitle:
      "Выберите нужный продукт — каждое направление работает на собственном маршруте без лишних экранов и путаницы.",
    citizenship: {
      badge: "Паспорт ЕС / ВНЖ / Репатриация",
      title: "Проверка права на ВНЖ и гражданство по корням",
      desc: "Быстрая проверка одного или нескольких родственников — без построения дерева и без деления на сложные ветки.",
      bullets: [
        "Простая форма без дерева — начните с 1 предка и добавьте ещё при желании",
        "Сверка городов с границами 1918–1945 гг. (DE, PL, RO, IL, LT, LV, HU)",
        "Живой поиск в открытых архивах, фонды и письма-запросы",
      ],
      primaryCta: "Начать проверку ВНЖ / паспорта",
      secondaryCta: "Подробнее о программах →",
    },
    genealogy: {
      badge: "Родословная и история семьи",
      title: "Генеалогическое дерево и архивные следы рода",
      desc: "Соберите полноценное семейное дерево до 4 поколений, изучите происхождение фамилий и скачайте GEDCOM.",
      bullets: [
        "Визуальный редактор дерева с материнской и отцовской линиями",
        "Поиск по OpenList, ГВАР 1914–1918, WikiTree и CompGen",
        "История родных городов, карта и бесплатный экспорт GEDCOM (.ged)",
      ],
      primaryCta: "Собрать семейное дерево",
      secondaryCta: "Подробнее о генеалогии →",
    },
    trustStrip: [
      "Первичный живой отчёт 100% бесплатно",
      "Без регистрации и без банковской карты",
      "Разовые пакеты без подписок",
    ],
    faqHeading: "Частые вопросы о Roots Radar",
  },
  uk: {
    badge: "Два спеціалізовані інструменти • Безкоштовний старт",
    h1: "Архівний пошук коріння: громадянство ЄС або генеалогічне дерево",
    subtitle:
      "Оберіть потрібний продукт — кожен напрямок працює за власним маршрутом без зайвих екранів.",
    citizenship: {
      badge: "Паспорт ЄС / ПМП / Репатріація",
      title: "Перевірка права на ПМП і громадянство за корінням",
      desc: "Швидка перевірка одного або кількох родичів — без побудови дерева та складних гілок.",
      bullets: [
        "Проста форма без дерева — почніть з 1 предка і додайте ще за бажанням",
        "Звірка міст із кордонами 1918–1945 рр. (DE, PL, RO, IL, LT, LV, HU)",
        "Живий пошук у відкритих архівах, фонди й готові листи",
      ],
      primaryCta: "Почати перевірку ПМП / паспорта",
      secondaryCta: "Детальніше про програми →",
    },
    genealogy: {
      badge: "Родовід та історія сім'ї",
      title: "Генеалогічне дерево та архівні сліди роду",
      desc: "Зберіть родинне дерево до 4 поколінь, дослідіть походження прізвищ і завантажте GEDCOM.",
      bullets: [
        "Візуальний редактор дерева з материнською та батьківською лініями",
        "Пошук у OpenList, ГВАР 1914–1918, WikiTree та CompGen",
        "Історія рідних міст, мапа й безкоштовний експорт GEDCOM (.ged)",
      ],
      primaryCta: "Зібрати родинне дерево",
      secondaryCta: "Детальніше про генеалогію →",
    },
    trustStrip: [
      "Первинний живий звіт 100% безкоштовно",
      "Без реєстрації та без картки",
      "Разові пакети без підписок",
    ],
    faqHeading: "Часті запитання про Roots Radar",
  },
  en: {
    badge: "Two Dedicated Tools • Free Live Start",
    h1: "Archival roots research: EU citizenship check or family tree builder",
    subtitle:
      "Choose your product—each tool has its own dedicated route and workflow with zero clutter.",
    citizenship: {
      badge: "EU Passport / Residency / Repatriation",
      title: "Citizenship & residency by descent check",
      desc: "Check one or multiple ancestors in a clean list—no family tree or maternal/paternal branches required.",
      bullets: [
        "Simple tree-free form — start with 1 ancestor and add more anytime",
        "1918–1945 historical border check (DE, PL, RO, IL, LT, LV, HU)",
        "Live open-archive scan, archive fonds & inquiry letters",
      ],
      primaryCta: "Start Citizenship Check",
      secondaryCta: "Explore eligible countries →",
    },
    genealogy: {
      badge: "Pedigree & Family Chronicle",
      title: "Family tree builder & archival genealogy",
      desc: "Build a visual 4-generation family tree, explore surname origins and town history, and export GEDCOM.",
      bullets: [
        "Interactive visual pedigree with maternal & paternal branches",
        "Live search across OpenList, GWAR 1914–1918, WikiTree & CompGen",
        "Town history, migration map & free GEDCOM (.ged) export",
      ],
      primaryCta: "Open Family Tree Builder",
      secondaryCta: "Explore genealogy features →",
    },
    trustStrip: [
      "Initial live report 100% free",
      "No sign-up or credit card required",
      "One-time upgrades, no subscriptions",
    ],
    faqHeading: "Frequently asked questions",
  },
};

export function HubLandingView() {
  const router = useRouter();
  const { locale } = useLocale();
  const c = HUB_COPY[locale];
  const landing = LANDING_TRANSLATIONS[locale];

  const [savedReportId, setSavedReportId] = useState<string | null>(null);
  const [paidRecoveryId, setPaidRecoveryId] = useState<string | null>(null);

  useEffect(() => {
    trackEvent("landing_viewed", { locale, product: "hub" });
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
          if (Date.now() - pending.createdAt < 30 * 60 * 1000) {
            router.push(ROUTES.report(pending.scanId));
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

  return (
    <div className="flex min-h-dvh flex-col">
      <Header locale={locale} product="hub" />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-10 px-3 py-6 sm:space-y-12 sm:px-6 sm:py-10">
        {(paidRecoveryId || savedReportId) && (
          <div
            className={`mx-auto flex max-w-4xl flex-col items-start justify-between gap-3 rounded-2xl border px-4 py-3 sm:flex-row sm:items-center sm:px-5 ${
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
                    ? "Оплата подтверждена! Ваш полный отчёт и Deep Research готовы."
                    : locale === "uk"
                      ? "Оплату підтверджено! Ваш повний звіт і Deep Research готові."
                      : "Payment confirmed! Your full report and Deep Research are ready."
                  : locale === "ru"
                    ? "У вас есть сохранённый отчёт Roots Radar — можете вернуться к нему в один клик."
                    : locale === "uk"
                      ? "У вас є збережений звіт Roots Radar — можете повернутися до нього в один клік."
                      : "You have a saved Roots Radar report — return to it in one click."}
              </span>
            </div>
            <Link
              href={ROUTES.report(paidRecoveryId || savedReportId || "")}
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

        {/* Hub Hero */}
        <section className="mx-auto max-w-3xl space-y-4 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#B8873B]/35 bg-[#FDF8EE] px-3.5 py-1 text-xs font-bold text-[#8A6120]">
            <span>{c.badge}</span>
          </div>
          <h1 className="text-[clamp(1.75rem,1.25rem+2.3vw,2.85rem)] font-extrabold leading-[1.12] tracking-tight text-[#172B4D]">
            {c.h1}
          </h1>
          <p className="mx-auto max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            {c.subtitle}
          </p>
        </section>

        {/* Two Isolated Product Cards */}
        <section
          aria-label="Roots Radar Products"
          className="mx-auto grid max-w-5xl gap-5 md:grid-cols-2"
        >
          {/* Product 1: Citizenship */}
          <article className="flex flex-col justify-between rounded-2xl border-2 border-[#2A6F4E]/35 bg-white p-6 shadow-md shadow-stone-900/5 sm:p-7">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2A6F4E]/30 bg-[#EEF7F2] px-3 py-1 text-[11px] font-bold text-[#1E4F38]">
                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{c.citizenship.badge}</span>
              </span>
              <h2 className="text-xl font-extrabold leading-snug text-[#172B4D]">
                {c.citizenship.title}
              </h2>
              <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
                {c.citizenship.desc}
              </p>
              <ul className="space-y-2 pt-1 text-xs text-slate-700 sm:text-sm">
                {c.citizenship.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#2A6F4E]"
                      aria-hidden="true"
                    />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 space-y-2.5 pt-2">
              <Link
                href={ROUTES.citizenship.check}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#1E3A68]"
              >
                <span>{c.citizenship.primaryCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href={ROUTES.citizenship.landing}
                className="flex min-h-10 w-full items-center justify-center rounded-xl border border-stone-200 bg-[#FAF9F6] px-4 py-2 text-xs font-bold text-[#172B4D] transition hover:border-[#172B4D]"
              >
                {c.citizenship.secondaryCta}
              </Link>
            </div>
          </article>

          {/* Product 2: Genealogy */}
          <article className="flex flex-col justify-between rounded-2xl border-2 border-[#B8873B]/40 bg-white p-6 shadow-md shadow-stone-900/5 sm:p-7">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B8873B]/35 bg-[#FDF8EE] px-3 py-1 text-[11px] font-bold text-[#8A6120]">
                <Trees className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{c.genealogy.badge}</span>
              </span>
              <h2 className="text-xl font-extrabold leading-snug text-[#172B4D]">
                {c.genealogy.title}
              </h2>
              <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
                {c.genealogy.desc}
              </p>
              <ul className="space-y-2 pt-1 text-xs text-slate-700 sm:text-sm">
                {c.genealogy.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#B8873B]"
                      aria-hidden="true"
                    />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 space-y-2.5 pt-2">
              <Link
                href={ROUTES.genealogy.tree}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#1E3A68]"
              >
                <span>{c.genealogy.primaryCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href={ROUTES.genealogy.landing}
                className="flex min-h-10 w-full items-center justify-center rounded-xl border border-stone-200 bg-[#FAF9F6] px-4 py-2 text-xs font-bold text-[#172B4D] transition hover:border-[#172B4D]"
              >
                {c.genealogy.secondaryCta}
              </Link>
            </div>
          </article>
        </section>

        {/* Trust strip */}
        <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-600">
          {c.trustStrip.map((item) => (
            <li key={item} className="inline-flex items-center gap-1.5">
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-[#2A6F4E]"
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        {/* Shared FAQ */}
        <section
          aria-labelledby="hub-faq-heading"
          className="mx-auto max-w-3xl space-y-3"
        >
          <div className="flex items-center justify-center gap-2">
            <HelpCircle className="h-5 w-5 text-[#B8873B]" aria-hidden="true" />
            <h2
              id="hub-faq-heading"
              className="text-lg font-extrabold text-[#172B4D] sm:text-xl"
            >
              {c.faqHeading}
            </h2>
          </div>
          <div className="space-y-2">
            {landing.faq.items.map((item) => (
              <details
                key={item.question}
                className="group rounded-2xl border border-stone-200 bg-white px-5 py-3.5 shadow-2xs"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-xs font-bold text-[#172B4D] select-none sm:text-sm [&::-webkit-details-marker]:hidden [&::marker]:hidden">
                  <span>{item.question}</span>
                  <ChevronDown
                    className="h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-2.5 border-t border-stone-100 pt-2.5 text-xs leading-relaxed text-slate-600">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter
        locale={locale}
        disclaimer={TREE_TRANSLATIONS[locale].disclaimer}
      />
    </div>
  );
}
