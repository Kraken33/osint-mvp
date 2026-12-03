"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Crown,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Header } from "@/components/Header";
import { useLocale } from "@/components/LocaleProvider";
import { SiteFooter } from "@/components/SiteFooter";
import { FOOTER_LABELS } from "@/lib/legal/legalContent";
import type { Locale } from "@/lib/types";

interface PricingTierCard {
  id: string;
  badge: string;
  name: string;
  price: string;
  billingNote: string;
  description: string;
  features: string[];
  highlighted?: boolean;
  cta: string;
}

interface PricingCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  noSubBadge: string;
  upgradeNote: string;
  legalNote: string;
  tiers: PricingTierCard[];
}

const PRICING_COPY: Record<Locale, PricingCopy> = {
  en: {
    eyebrow: "TRANSPARENT ONE-TIME PRICING",
    title: "Start with a Free Live Scan — pay only if you want the Deep Archive Dossier",
    subtitle:
      "Every paid package on Roots Radar is a single one-time payment. No subscriptions, no recurring charges, and no hidden fees.",
    noSubBadge: "One-time purchase • No auto-renewal",
    upgradeNote:
      "Already unlocked Deep Archive (€5)? You can upgrade to the Full Citizenship Dossier at any time by paying only the €10 difference.",
    legalNote:
      "All reports are informational OSINT research dossiers across publicly accessible archives and historical borders — not formal legal advice. See our Terms of Service and 14-day Refund Policy below.",
    tiers: [
      {
        id: "free",
        badge: "Free Preview",
        name: "Free Live Report",
        price: "€0",
        billingNote: "Free forever • No card needed",
        description:
          "Run a live archival & pre-1945 border scan for 1 ancestor or up to 4 generations.",
        features: [
          "Top 2 verified live leads with clickable archive URLs",
          "Pre-1945 historical border matching (PL, DE, RO, LV, LT, IL)",
          "Gap analysis & next-step preview",
          "Shareable permanent report link (/report/[id])",
        ],
        cta: "Run Free Scan",
      },
      {
        id: "deep_archive",
        badge: "Most Popular",
        name: "Deep Archive",
        price: "€5",
        billingNote: "One-time payment • Incl. taxes where applicable",
        description:
          "Unlock every archival lead, exact fond/metric-book pointers, and ready-to-send archive letters.",
        features: [
          "All remaining verified leads & clickable source links",
          "6 pre-filled deep-links for gated archives (Yad Vashem, Arolsen, JewishGen, CompGen, Pamyat Naroda)",
          "Deep town & metric-book archival investigation",
          "Personalized archive inquiry letters (DE / PL / RO / RU)",
          "Decoding & review for up to 2 uploaded certificates (JPG/PNG/PDF) + family notes",
        ],
        highlighted: true,
        cta: "Start Free Scan, Then Unlock €5",
      },
      {
        id: "full_dossier",
        badge: "Complete Audit",
        name: "Full Citizenship Dossier",
        price: "€15",
        billingNote: "One-time payment (or +€10 upgrade from Deep Archive)",
        description:
          "Expanded multi-stage cross-checked search, legal-pathway & blocker audit, and a printable step-by-step action roadmap.",
        features: [
          "Everything included in Deep Archive (€5)",
          "Expanded multi-stage search & cross-verification across archival and legal sources",
          "Country-by-country citizenship & residency pathway audit",
          "Legal blockers, document chain gaps & risk warnings",
          "Clear step-by-step action roadmap from first request to filing",
          "Printable PDF dossier layout",
          "Consular readiness audit for up to 5 uploaded certificates",
        ],
        cta: "Start Free Scan, Then Unlock €15",
      },
    ],
  },
  ru: {
    eyebrow: "ПРОЗРАЧНЫЕ РАЗОВЫЕ ТАРИФЫ",
    title: "Начните с бесплатного живого скана — платите только за глубокое архивное досье",
    subtitle:
      "Все платные тарифы Roots Radar — это разовая оплата. Без подписок, автопродлений и скрытых списаний.",
    noSubBadge: "Разовая оплата • Без подписок",
    upgradeNote:
      "Уже открыли Deep Archive (€5)? Перейти на Full Citizenship Dossier можно в любой момент, доплатив только разницу €10.",
    legalNote:
      "Все отчёты носят информационно-исследовательский характер (OSINT-поиск по открытым архивам и историческим границам) и не являются юридической консультацией. Подробнее — в Условиях использования и Политике возвратов ниже.",
    tiers: [
      {
        id: "free",
        badge: "Бесплатно",
        name: "Бесплатный живой отчёт",
        price: "€0",
        billingNote: "Бесплатно • Без привязки карты",
        description:
          "Живой поиск по открытым архивам и границам до 1945 года по 1 предку или дереву до 4 поколений.",
        features: [
          "Топ-2 проверенные находки с кликабельными ссылками на источники",
          "Сверка с историческими границами до 1945 г. (PL, DE, RO, LV, LT, IL)",
          "Разбор пробелов в родословной",
          "Постоянная ссылка на отчёт (/report/[id])",
        ],
        cta: "Запустить бесплатный скан",
      },
      {
        id: "deep_archive",
        badge: "Популярный",
        name: "Deep Archive",
        price: "€5",
        billingNote: "Разовая оплата • Без автопродления",
        description:
          "Полный список находок, точные ориентиры фондов и метрических книг + готовые письма в архивы.",
        features: [
          "Все оставшиеся проверенные находки и ссылки на источники",
          "6 предзаполненных ссылок в закрытые архивы (Yad Vashem, Arolsen, JewishGen, CompGen, Память Народа)",
          "Глубокий поиск по населённому пункту и метрическим книгам",
          "Персональные шаблоны писем в архивы (DE / PL / RO / RU)",
          "Расшифровка до 2 загруженных справок (JPG/PNG/PDF) + разбор семейных гипотез",
        ],
        highlighted: true,
        cta: "Сначала бесплатный скан → €5",
      },
      {
        id: "full_dossier",
        badge: "Максимум",
        name: "Full Citizenship Dossier",
        price: "€15",
        billingNote: "Разовая оплата (или доплата +€10 с Deep Archive)",
        description:
          "Расширенный многоступенчатый поиск, полный аудит оснований на паспорт/ВНЖ и чёткий пошаговый маршрут в PDF.",
        features: [
          "Всё, что входит в Deep Archive (€5)",
          "Расширенные многоступенчатые методы поиска и перекрёстная сверка источников",
          "Аудит программ гражданства и ВНЖ по подходящим странам",
          "Выявление ограничений, пробелов в цепочке документов и рисков",
          "Чёткий пошаговый маршрут от первого запроса до подачи",
          "Версия досье для печати / сохранения в PDF",
          "Аудит готовности до 5 загруженных справок к подаче",
        ],
        cta: "Сначала бесплатный скан → €15",
      },
    ],
  },
  uk: {
    eyebrow: "ПРОЗОРІ РАЗОВІ ТАРИФИ",
    title: "Почніть із безкоштовного живого скану — сплачуйте лише за глибоке архівне досьє",
    subtitle:
      "Усі платні пакети Roots Radar — це разова оплата. Без підписок, автоподовжень і прихованих списань.",
    noSubBadge: "Разова оплата • Без підписок",
    upgradeNote:
      "Вже відкрили Deep Archive (€5)? Перейти на Full Citizenship Dossier можна в будь-який момент, доплативши лише різницю €10.",
    legalNote:
      "Усі звіти мають інформаційно-дослідницький характер (OSINT-пошук за відкритими архівами та історичними кордонами) і не є юридичною консультацією.",
    tiers: [
      {
        id: "free",
        badge: "Безкоштовно",
        name: "Безкоштовний живий звіт",
        price: "€0",
        billingNote: "Безкоштовно • Без картки",
        description:
          "Живий пошук за відкритими архівами та кордонами до 1945 року для 1 предка або дерева до 4 поколінь.",
        features: [
          "Топ-2 перевірені знахідки з активними посиланнями",
          "Звірка з історичними кордонами до 1945 р. (PL, DE, RO, LV, LT, IL)",
          "Аналіз прогалин у родоводі",
          "Постійне посилання на звіт (/report/[id])",
        ],
        cta: "Запустити безкоштовний скан",
      },
      {
        id: "deep_archive",
        badge: "Популярний",
        name: "Deep Archive",
        price: "€5",
        billingNote: "Разова оплата • Без автоподовження",
        description:
          "Усі знахідки, орієнтири фондів та метричних книг + готові листи до архівів.",
        features: [
          "Усі перевірені знахідки та джерела",
          "6 підготовлених посилань у закриті архіви (Yad Vashem, Arolsen, JewishGen, CompGen тощо)",
          "Глибокий пошук за населеним пунктом і метричними книгами",
          "Шаблони запитів до архівів (DE / PL / RO / RU)",
          "Розшифровка до 2 завантажених довідок (JPG/PNG/PDF)",
        ],
        highlighted: true,
        cta: "Спочатку безкоштовний скан → €5",
      },
      {
        id: "full_dossier",
        badge: "Максимум",
        name: "Full Citizenship Dossier",
        price: "€15",
        billingNote: "Разова оплата (або доплата +€10 з Deep Archive)",
        description:
          "Розширений багатоступеневий пошук, аудит програм громадянства/ПМП і чіткий покроковий маршрут у PDF.",
        features: [
          "Усе з Deep Archive (€5)",
          "Розширені багатоступеневі методи пошуку й перехресна звірка джерел",
          "Аудит програм громадянства та ПМП за країнами",
          "Виявлення обмежень, ризиків і прогалин у ланцюжку документів",
          "Чіткий покроковий маршрут від першого запиту до подачі",
          "Друкована PDF-версія досьє",
          "Перевірка до 5 завантажених документів",
        ],
        cta: "Спочатку безкоштовний скан → €15",
      },
    ],
  },
};

export function PricingPageView() {
  const { locale } = useLocale();
  const copy = PRICING_COPY[locale];
  const labels = FOOTER_LABELS[locale];

  return (
    <div className="flex min-h-dvh flex-col">
      <Header locale={locale} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition-colors hover:text-[#172B4D]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{labels.backHome}</span>
        </Link>

        <section className="mx-auto mt-6 max-w-3xl text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#B8873B]/35 bg-[#FDF8EE] px-3 py-1 text-[11px] font-semibold text-[#8A6120]">
            <Sparkles className="h-3.5 w-3.5 text-[#B8873B]" aria-hidden="true" />
            <span>{copy.eyebrow}</span>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#172B4D] sm:text-4xl">
            {copy.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            {copy.subtitle}
          </p>
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#2A6F4E]/25 bg-[#EEF7F2] px-3.5 py-1 text-xs font-semibold text-[#1E4F38]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.noSubBadge}</span>
          </div>
        </section>

        <section className="mt-10 grid gap-5 lg:grid-cols-3">
          {copy.tiers.map((tier) => (
            <div
              key={tier.id}
              className={`flex flex-col rounded-2xl border p-6 shadow-xs ${
                tier.highlighted
                  ? "border-[#172B4D] bg-white ring-2 ring-[#172B4D]/10"
                  : "border-stone-200 bg-white"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    tier.highlighted
                      ? "bg-[#172B4D] text-white"
                      : tier.id === "full_dossier"
                        ? "border border-[#B8873B]/40 bg-[#FDF8EE] text-[#8A6120]"
                        : "border border-[#2A6F4E]/30 bg-[#EEF7F2] text-[#1E4F38]"
                  }`}
                >
                  {tier.id === "full_dossier" && (
                    <Crown className="h-3 w-3" aria-hidden="true" />
                  )}
                  {tier.badge}
                </span>
              </div>

              <h2 className="mt-4 text-xl font-bold text-[#172B4D]">
                {tier.name}
              </h2>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-[#172B4D]">
                  {tier.price}
                </span>
              </div>
              <p className="mt-1 text-xs font-medium text-slate-500">
                {tier.billingNote}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {tier.description}
              </p>

              <ul className="mt-5 flex-1 space-y-2.5 text-sm text-slate-700">
                {tier.features.map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#2A6F4E]"
                      aria-hidden="true"
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <Link
                href="/tree"
                className={`mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition ${
                  tier.highlighted
                    ? "bg-[#172B4D] text-white hover:bg-[#1E3A68]"
                    : "border border-[#172B4D]/25 bg-[#F8F7F4] text-[#172B4D] hover:bg-[#172B4D] hover:text-white"
                }`}
              >
                <span>{tier.cta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ))}
        </section>

        <section className="mx-auto mt-8 max-w-3xl space-y-3 rounded-2xl border border-stone-200 bg-white p-5 text-center text-xs leading-relaxed text-slate-600 sm:text-sm">
          <p className="font-medium text-[#172B4D]">{copy.upgradeNote}</p>
          <p className="text-xs text-slate-500">{copy.legalNote}</p>
        </section>
      </main>

      <SiteFooter locale={locale} />
    </div>
  );
}
