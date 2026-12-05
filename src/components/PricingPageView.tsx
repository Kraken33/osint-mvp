"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  CreditCard,
  Crown,
  HelpCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Header } from "@/components/Header";
import { useLocale } from "@/components/LocaleProvider";
import { SiteFooter } from "@/components/SiteFooter";
import { trackEvent } from "@/lib/analytics/track";
import { FOOTER_LABELS } from "@/lib/legal/legalContent";
import {
  getProductHomeRoute,
  ROUTES,
  type ProductArea,
} from "@/lib/routes";
import type { Locale } from "@/lib/types";

interface PricingTierCard {
  id: string;
  badge: string;
  name: string;
  price: string;
  eta: string;
  billingNote: string;
  bestFor: string;
  description: string;
  features: string[];
  highlighted?: boolean;
  cta: string;
  href: string;
}

interface PricingFaqItem {
  q: string;
  a: string;
}

interface PricingCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  noSubBadge: string;
  priceAnchorTitle: string;
  priceAnchorBody: string;
  paymentMethodsLabel: string;
  paymentMethodsList: string[];
  guaranteeTitle: string;
  guaranteeBody: string;
  upgradeNote: string;
  faqHeading: string;
  faq: PricingFaqItem[];
  legalNote: string;
  tiers: PricingTierCard[];
}

const PRICING_COPY: Record<Locale, PricingCopy> = {
  en: {
    eyebrow: "TRANSPARENT ONE-TIME PRICING",
    title:
      "Start with a Free Live Scan — pay once only if you want archive fonds, letters & a legal roadmap",
    subtitle:
      "Every paid package on Roots Radar is a single one-time payment. No subscriptions, no recurring charges, and no hidden fees.",
    noSubBadge: "One-time purchase • No auto-renewal • Ready in 30–90 sec",
    priceAnchorTitle: "Why this saves weeks and hundreds of euros",
    priceAnchorBody:
      "Hiring a private genealogist or immigration lawyer for initial archive lookup and 1 foreign-language inquiry usually costs €150–€350 and takes 1–2 weeks. Here you get the full research pass in 30–90 seconds.",
    paymentMethodsLabel: "Accepted payment methods (via Lava.top):",
    paymentMethodsList: [
      "EU & Intl Cards (EUR / USD)",
      "Apple Pay",
      "PayPal",
      "RU Cards (MIR) & SBP (RUB)",
    ],
    guaranteeTitle: "Honest 14-day quality & technical refund guarantee",
    guaranteeBody:
      "If your paid dossier does not include concrete regional archive fonds and personalized archive letters for your entered data, or fails technically, email support@rootsradar.cc within 14 days for a 100% refund.",
    upgradeNote:
      "Already unlocked Deep Archive + Letters (€5)? Upgrade to the Full Citizenship Dossier at any time by paying only the +€10 difference.",
    faqHeading: "Pricing & Payment FAQ",
    faq: [
      {
        q: "Do I have to pay before seeing if anything exists for my family?",
        a: "No. You run up to 2 free live scans per day with zero sign-up or card required. You immediately see your 1918–1945 border map, surname archive spellings, open-archive records, and matched countries before deciding whether to upgrade.",
      },
      {
        q: "What is the main difference between €5 and €15?",
        a: "The €5 Deep Archive + Letters pack locates exact regional archives and surviving metric books, unlocks 7 gated databases, drafts ready-to-send inquiry letters (PL/DE/RO/RU), and reviews up to 2 old certificates. The €15 Full Citizenship Dossier adds expanded multi-stage cross-checked search, a 2026 legal eligibility & blocker audit, a step-by-step filing roadmap, printable PDF layout, and OCR audit for up to 5 certificates.",
      },
      {
        q: "Can I start with €5 and upgrade to €15 later?",
        a: "Yes. Inside your permanent report (/report/[id]) you can upgrade from €5 to Full Citizenship Dossier at any time for only the +€10 difference.",
      },
      {
        q: "Which currencies and cards are supported?",
        a: "Checkout via Lava.top supports EUR (EU/intl Visa & Mastercard, Apple Pay, PayPal), USD (Visa/Mastercard), and RUB (Russian cards / MIR and SBP).",
      },
      {
        q: "How are uploaded certificate photos handled?",
        a: "Upload only historical certificates/extracts (no modern passports or IDs). Files are processed in memory for OCR & verification and are never stored permanently.",
      },
    ],
    legalNote:
      "All reports are informational OSINT research dossiers across publicly accessible archives and historical borders — not formal legal advice. See our Terms of Service and 14-day Refund Policy below.",
    tiers: [
      {
        id: "free",
        badge: "Free Start",
        name: "Free Live Report",
        price: "€0",
        eta: "Instant • Up to 2 scans/day",
        billingNote: "Free forever • No sign-up or card",
        bestFor: "Best for: Checking if your family has pre-1945 roots leads",
        description:
          "Run a live open-archive & pre-1945 border scan for 1 ancestor or up to 4 generations.",
        features: [
          "Live open-archive records with clickable source URLs",
          "Interactive 1918–1945 historical border map (PL, DE, RO, LV, LT, IL)",
          "Surname Code with copyable Cyrillic & Latin archival spellings",
          "Shareable permanent report link (/report/[id]) + GEDCOM export",
        ],
        cta: "Run Free Scan",
        href: "/citizenship/check",
      },
      {
        id: "deep_archive",
        badge: "Archive Essentials",
        name: "Deep Archive + Letters",
        price: "€5",
        eta: "Ready in 30–60 sec",
        billingNote: "One-time payment • No subscription",
        bestFor:
          "Best for: Users who already know their target country and need exact archive fonds & letters",
        description:
          "Pinpoint surviving metric-book fonds, unlock 7 gated portals, and get ready-to-send archive letters.",
        features: [
          "7 pre-filled gated & specialized databases (Arolsen, Yad Vashem, JewishGen, CompGen 1890, Yandex Archive, Pamyat Naroda, Familio)",
          "Deep town & surviving metric-book archival investigation",
          "Personalized archive inquiry letters (PL / DE / RO / RU)",
          "AI OCR decoding for up to 2 uploaded certificates (JPG/PNG/PDF) + hypothesis check",
        ],
        cta: "Start Free Scan → Unlock €5",
        href: "/citizenship/check",
      },
      {
        id: "full_dossier",
        badge: "Best for Citizenship",
        name: "Full Citizenship Dossier",
        price: "€15",
        eta: "Ready in 45–90 sec",
        billingNote: "One-time payment (or +€10 upgrade from €5)",
        bestFor:
          "Best for: Checking 2026 citizenship rules, hidden blockers, and getting a complete filing roadmap",
        description:
          "Multi-stage cross-checked archival search, 2026 legal-pathway & blocker audit, and a printable PDF roadmap.",
        features: [
          "Everything included in Deep Archive + Letters (€5)",
          "Expanded multi-stage cross-verification across archival and legal sources",
          "2026 country-by-country citizenship & residency pathway audit",
          "Hidden legal blockers, generation cutoffs, language rules & risk warnings",
          "Step-by-step action roadmap from first archive letter to consular filing",
          "Printable PDF dossier layout + consular audit for up to 5 uploaded certificates",
        ],
        highlighted: true,
        cta: "Start Free Scan → Unlock €15",
        href: "/citizenship/check",
      },
    ],
  },
  ru: {
    eyebrow: "ПРОЗРАЧНЫЕ РАЗОВЫЕ ТАРИФЫ",
    title:
      "Начните с бесплатного скана — платите разово только за архивные фонды, письма и правовой план",
    subtitle:
      "Все платные пакеты Roots Radar — это разовая оплата. Без подписок, автопродлений и скрытых списаний.",
    noSubBadge: "Разовая оплата • Без подписок • Готово за 30–90 сек",
    priceAnchorTitle: "Почему это экономит недели и сотни евро",
    priceAnchorBody:
      "Первичный поиск архивных фондов и составление 1 официального запроса у частного генеалога или юриста по репатриации обычно стоит €150–€350 и занимает 1–2 недели. Здесь вы получаете готовое досье за 30–90 секунд.",
    paymentMethodsLabel: "Способы оплаты (через Lava.top):",
    paymentMethodsList: [
      "Карты РФ (МИР / Visa / MC) и СБП (₽)",
      "Карты ЕС и мира (€ / $)",
      "Apple Pay",
      "PayPal",
    ],
    guaranteeTitle: "Честная 14-дневная гарантия качества и возврата",
    guaranteeBody:
      "Если в оплаченном отчёте не окажется конкретных областных архивных фондов и персональных писем именно по вашим данным или произойдёт технический сбой — напишите на support@rootsradar.cc в течение 14 дней, и мы вернём 100% оплаты.",
    upgradeNote:
      "Уже открыли «Архивный поиск + Письма» (€5)? Перейти на «Полное досье на гражданство» можно в любой момент, доплатив только разницу +€10.",
    faqHeading: "Частые вопросы о тарифах и оплате",
    faq: [
      {
        q: "Нужно ли платить заранее, чтобы узнать, есть ли у семьи зацепки?",
        a: "Нет. Доступно до 2 бесплатных живых сканов в сутки — без регистрации и привязки карты. Вы сразу увидите карту исторических границ 1918–1945 гг., варианты написания фамилии, открытые архивные записи и подходящие страны, и только потом решите, нужен ли глубокий пакет.",
      },
      {
        q: "В чём главная разница между €5 и €15?",
        a: "Пакет €5 («Архивный поиск + Письма») нужен, чтобы узнать, в каких именно архивах лежат метрические книги по городам предков, получить готовые письма-запросы (PL/DE/RO/RU), 7 закрытых баз и расшифровку до 2 старых справок. Пакет €15 («Полное досье») добавляет многоступенчатый поиск с перекрёстной сверкой, правовой аудит программ 2026 года (колено родства, язык, скрытые блокеры), пошаговый маршрут подачи, PDF для печати и проверку до 5 справок.",
      },
      {
        q: "Можно ли начать с €5, а потом докупить €15?",
        a: "Да. Внутри вашего отчёта (/report/[id]) можно в любой момент обновиться до «Полного досье», доплатив только разницу +€10 — без двойной оплаты.",
      },
      {
        q: "Можно ли оплатить российской картой или по СБП?",
        a: "Да. Оплата через Lava.top принимает российские карты (МИР / Visa / Mastercard) и СБП в рублях, а также карты ЕС/мира, Apple Pay и PayPal в EUR/USD.",
      },
      {
        q: "Безопасно ли загружать фото старых свидетельств для расшифровки?",
        a: "Загружайте только исторические справки и свидетельства (без современных паспортов). Файлы обрабатываются в памяти для OCR и сверки с архивами и не хранятся на сервере постоянно.",
      },
    ],
    legalNote:
      "Все отчёты носят информационно-исследовательский характер (OSINT-поиск по открытым архивам и историческим границам) и не являются юридической консультацией. Подробнее — в Условиях использования и Политике возвратов ниже.",
    tiers: [
      {
        id: "free",
        badge: "Бесплатный старт",
        name: "Бесплатный живой отчёт",
        price: "€0",
        eta: "Мгновенно • До 2 сканов/сутки",
        billingNote: "Бесплатно • Без регистрации и карты",
        bestFor: "Кому подойдёт: проверить, есть ли у семьи зацепки до 1945 г.",
        description:
          "Живой поиск по открытым архивам и историческим границам по 1 предку или дереву до 4 поколений.",
        features: [
          "Найденные записи из открытых архивов с кликабельными ссылками",
          "Интерактивная карта границ 1918–1945 гг. (PL, DE, RO, LV, LT, IL)",
          "Код фамилии с архивными вариантами написания для копирования",
          "Постоянная ссылка на отчёт (/report/[id]) и экспорт GEDCOM",
        ],
        cta: "Запустить бесплатный скан",
        href: "/citizenship/check",
      },
      {
        id: "deep_archive",
        badge: "База архивов",
        name: "Архивный поиск + Письма",
        price: "€5",
        eta: "Готово за 30–60 сек",
        billingNote: "Разовая оплата • Без автопродления",
        bestFor:
          "Кому подойдёт: уже знаете страну и нужны точные архивные фонды + готовые письма",
        description:
          "Поиск точных фондов и метрических книг, 7 закрытых баз и готовые официальные письма-запросы.",
        features: [
          "7 предзаполненных закрытых и профильных баз (Arolsen, Yad Vashem, JewishGen, CompGen 1890, Яндекс Архив, Память Народа, Familio)",
          "Глубокий поиск по населённому пункту и судьбе метрических книг",
          "Персональные письма-запросы в архивы (PL / DE / RO / RU)",
          "AI-расшифровка до 2 загруженных справок (JPG/PNG/PDF) + проверка семейных гипотез",
        ],
        cta: "Сначала бесплатный скан → €5",
        href: "/citizenship/check",
      },
      {
        id: "full_dossier",
        badge: "Лучший выбор для гражданства",
        name: "Полное досье на гражданство",
        price: "€15",
        eta: "Готово за 45–90 сек",
        billingNote: "Разовая оплата (или доплата +€10 с пакета €5)",
        bestFor:
          "Кому подойдёт: хотите проверить законы 2026 года, скрытые ограничения и получить пошаговый план в PDF",
        description:
          "Многоступенчатый перекрёстный поиск, правовой аудит 2026 года и чёткий маршрут до подачи в PDF.",
        features: [
          "Всё, что входит в «Архивный поиск + Письма» (€5)",
          "Расширенный многоступенчатый поиск с перекрёстной сверкой источников",
          "Аудит программ гражданства и ВНЖ по законам 2026 года",
          "Выявление скрытых блокеров, ограничений по поколениям, языку и цепочке документов",
          "Пошаговый маршрут действий от первого запроса до подачи в консульство",
          "Готовое PDF-досье для печати + аудит до 5 загруженных справок",
        ],
        highlighted: true,
        cta: "Сначала бесплатный скан → €15",
        href: "/citizenship/check",
      },
    ],
  },
  uk: {
    eyebrow: "ПРОЗОРІ РАЗОВІ ТАРИФИ",
    title:
      "Почніть із безкоштовного скану — сплачуйте разово лише за архівні фонди, листи та правовий план",
    subtitle:
      "Усі платні пакети Roots Radar — це разова оплата. Без підписок, автоподовжень і прихованих списань.",
    noSubBadge: "Разова оплата • Без підписок • Готово за 30–90 сек",
    priceAnchorTitle: "Чому це економить тижні та сотні євро",
    priceAnchorBody:
      "Первинний пошук архівних фондів і складання 1 офіційного запиту у приватного генеалога чи юриста зазвичай коштує €150–€350 і триває 1–2 тижні. Тут ви отримуєте готове досьє за 30–90 секунд.",
    paymentMethodsLabel: "Способи оплати (через Lava.top):",
    paymentMethodsList: [
      "Картки ЄС і світу (EUR / USD)",
      "Apple Pay",
      "PayPal",
      "Інші локальні методи",
    ],
    guaranteeTitle: "Чесна 14-денна гарантія якості та повернення",
    guaranteeBody:
      "Якщо в оплаченому звіті не виявиться конкретних архівних фондів і персональних листів саме за вашими даними або станеться технічний збій — напишіть на support@rootsradar.cc протягом 14 днів, і ми повернемо 100% оплати.",
    upgradeNote:
      "Вже відкрили «Архівний пошук + Листи» (€5)? Перейти на «Повне досьє на громадянство» можна будь-коли, доплативши лише різницю +€10.",
    faqHeading: "Часті запитання про тарифи та оплату",
    faq: [
      {
        q: "Чи потрібно платити наперед, щоб дізнатися, чи є в родини зачіпки?",
        a: "Ні. Доступно до 2 безкоштовних живих сканів на добу — без реєстрації й картки. Ви одразу бачите мапу кордонів 1918–1945 рр., варіанти написання прізвища, відкриті записи й відповідні країни.",
      },
      {
        q: "У чому головна різниця між €5 та €15?",
        a: "Пакет €5 знаходить точні обласні архіви та метричні книги, відкриває 7 закритих баз, готує листи-запити (PL/DE/RO/RU) та розшифровує до 2 довідок. Пакет €15 додає багатоступеневий пошук із перехресною звіркою, аудит законів 2026 року, покроковий маршрут подачі у PDF та перевірку до 5 довідок.",
      },
      {
        q: "Чи можна почати з €5, а потім докупити €15?",
        a: "Так. Усередині вашого звіту (/report/[id]) можна будь-коли оновитись до Повного досьє, доплативши лише різницю +€10.",
      },
    ],
    legalNote:
      "Усі звіти мають інформаційно-дослідницький характер (OSINT-пошук за відкритими архівами та історичними кордонами) і не є юридичною консультацією.",
    tiers: [
      {
        id: "free",
        badge: "Безкоштовний старт",
        name: "Безкоштовний живий звіт",
        price: "€0",
        eta: "Миттєво • До 2 сканів/добу",
        billingNote: "Безкоштовно • Без реєстрації та картки",
        bestFor: "Кому підійде: перевірити, чи є в родини зачіпки до 1945 р.",
        description:
          "Живий пошук за відкритими архівами та кордонами до 1945 року для 1 предка або дерева до 4 поколінь.",
        features: [
          "Знайдені записи з відкритих архівів з активними посиланнями",
          "Інтерактивна мапа кордонів 1918–1945 рр. (PL, DE, RO, LV, LT, IL)",
          "Код прізвища з архівними варіантами написання",
          "Постійне посилання на звіт (/report/[id]) та експорт GEDCOM",
        ],
        cta: "Запустити безкоштовний скан",
        href: "/citizenship/check",
      },
      {
        id: "deep_archive",
        badge: "База архівів",
        name: "Архівний пошук + Листи",
        price: "€5",
        eta: "Готово за 30–60 сек",
        billingNote: "Разова оплата • Без автоподовження",
        bestFor:
          "Кому підійде: вже знаєте країну і потрібні точні фонди та листи до архівів",
        description:
          "Пошук точних фондів і метричних книг, 7 закритих баз та готові офіційні листи-запити.",
        features: [
          "7 підготовлених закритих і профільних баз (Arolsen, Yad Vashem, JewishGen, CompGen 1890, Яндекс Архів, Пам'ять Народу, Familio)",
          "Глибокий пошук за населеним пунктом і метричними книгами",
          "Персональні листи-запити до архівів (PL / DE / RO / RU)",
          "AI-розшифровка до 2 завантажених довідок (JPG/PNG/PDF) + перевірка гіпотез",
        ],
        cta: "Спочатку безкоштовний скан → €5",
        href: "/citizenship/check",
      },
      {
        id: "full_dossier",
        badge: "Найкращий вибір для громадянства",
        name: "Повне досьє на громадянство",
        price: "€15",
        eta: "Готово за 45–90 сек",
        billingNote: "Разова оплата (або доплата +€10 з пакета €5)",
        bestFor:
          "Кому підійде: хочете перевірити закони 2026 року, обмеження й отримати покроковий план у PDF",
        description:
          "Багатоступеневий перехресний пошук, аудит програм громадянства 2026 і маршрут подачі у PDF.",
        features: [
          "Усе з пакета «Архівний пошук + Листи» (€5)",
          "Розширений багатоступеневий пошук із перехресною звіркою джерел",
          "Аудит програм громадянства та ПМП за законами 2026 року",
          "Виявлення обмежень, ризиків і прогалин у ланцюжку документів",
          "Чіткий покроковий маршрут від першого запиту до подачі",
          "Друкована PDF-версія досьє + перевірка до 5 завантажених документів",
        ],
        highlighted: true,
        cta: "Спочатку безкоштовний скан → €15",
        href: "/citizenship/check",
      },
    ],
  },
};

export function PricingPageView() {
  const { locale } = useLocale();
  const searchParams = useSearchParams();
  const rawProduct = searchParams.get("product");
  const product: ProductArea =
    rawProduct === "citizenship" || rawProduct === "genealogy"
      ? rawProduct
      : "hub";
  const backHref = getProductHomeRoute(product);
  const startHref =
    product === "genealogy"
      ? ROUTES.genealogy.tree
      : ROUTES.citizenship.check;

  const copy = PRICING_COPY[locale];
  const labels = FOOTER_LABELS[locale];

  useEffect(() => {
    trackEvent("pricing_viewed", { locale, product });
  }, [locale, product]);

  return (
    <div className="flex min-h-dvh flex-col">
      <Header locale={locale} product={product} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <Link
          href={backHref}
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

        {/* Price anchor vs immigration lawyer / genealogist */}
        <section className="mx-auto mt-7 max-w-3xl rounded-2xl border border-[#B8873B]/35 bg-[#FDF8EE]/75 px-5 py-4 text-center text-xs leading-relaxed text-slate-700 sm:text-sm">
          <strong className="font-bold text-[#172B4D]">
            {copy.priceAnchorTitle}:{" "}
          </strong>
          <span>{copy.priceAnchorBody}</span>
        </section>

        <section className="mt-8 grid gap-5 lg:grid-cols-3">
          {copy.tiers.map((tier) => (
            <div
              key={tier.id}
              className={`flex flex-col rounded-2xl border p-6 shadow-xs ${
                tier.highlighted
                  ? "border-[#172B4D] bg-gradient-to-b from-[#FDF8EE]/60 via-white to-white ring-2 ring-[#172B4D]/15 shadow-md"
                  : "border-stone-200 bg-white"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    tier.highlighted
                      ? "bg-[#172B4D] text-[#E4B865]"
                      : tier.id === "deep_archive"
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
              <div className="mt-2 flex items-baseline gap-2.5">
                <span className="text-3xl font-extrabold text-[#172B4D]">
                  {tier.price}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  {tier.eta}
                </span>
              </div>
              <p className="mt-1 text-xs font-medium text-slate-500">
                {tier.billingNote}
              </p>

              <p className="mt-3 rounded-lg bg-[#F8F7F4] px-3 py-2 text-xs font-semibold text-[#172B4D]">
                {tier.bestFor}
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
                href={startHref}
                className={`mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition ${
                  tier.highlighted
                    ? "bg-[#172B4D] text-white shadow-sm hover:bg-[#1E3A68]"
                    : "border border-[#172B4D]/25 bg-[#F8F7F4] text-[#172B4D] hover:bg-[#172B4D] hover:text-white"
                }`}
              >
                <span>{tier.cta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ))}
        </section>

        {/* Payment methods + 14-day quality guarantee */}
        <section className="mx-auto mt-8 grid max-w-4xl gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[#2A6F4E]/35 bg-[#EEF7F2]/65 p-5">
            <div className="flex items-start gap-2.5">
              <ShieldCheck
                className="mt-0.5 h-5 w-5 shrink-0 text-[#2A6F4E]"
                aria-hidden="true"
              />
              <div className="space-y-1 text-xs leading-relaxed text-[#1E4F38] sm:text-sm">
                <h2 className="font-extrabold">{copy.guaranteeTitle}</h2>
                <p className="text-slate-700">{copy.guaranteeBody}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-5">
            <div className="flex items-start gap-2.5">
              <CreditCard
                className="mt-0.5 h-5 w-5 shrink-0 text-[#B8873B]"
                aria-hidden="true"
              />
              <div className="space-y-2 text-xs leading-relaxed text-slate-700 sm:text-sm">
                <h2 className="font-extrabold text-[#172B4D]">
                  {copy.paymentMethodsLabel}
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {copy.paymentMethodsList.map((method) => (
                    <span
                      key={method}
                      className="rounded-full border border-stone-200 bg-[#F8F7F4] px-2.5 py-1 text-[11px] font-semibold text-[#172B4D]"
                    >
                      {method}
                    </span>
                  ))}
                </div>
                <p className="text-xs font-medium text-slate-600">
                  {copy.upgradeNote}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing FAQ Accordion (native <details> for accessibility & AI-agent extractability) */}
        <section
          aria-labelledby="pricing-faq-heading"
          className="mx-auto mt-10 max-w-3xl space-y-3"
        >
          <h2
            id="pricing-faq-heading"
            className="flex items-center justify-center gap-2 text-center text-lg font-extrabold text-[#172B4D] sm:text-xl"
          >
            <HelpCircle className="h-5 w-5 text-[#B8873B]" aria-hidden="true" />
            <span>{copy.faqHeading}</span>
          </h2>
          <div className="space-y-2">
            {copy.faq.map((item) => (
              <details
                key={item.q}
                className="group rounded-xl border border-stone-200 bg-white px-4 py-3 shadow-2xs"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-xs font-bold text-[#172B4D] select-none sm:text-sm [&::-webkit-details-marker]:hidden [&::marker]:hidden">
                  <span>{item.q}</span>
                  <ChevronDown
                    className="h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-2.5 border-t border-stone-100 pt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        <section className="mx-auto mt-8 max-w-3xl rounded-2xl border border-stone-200 bg-white p-5 text-center text-xs leading-relaxed text-slate-500">
          <p>{copy.legalNote}</p>
        </section>
      </main>

      <SiteFooter locale={locale} />
    </div>
  );
}
