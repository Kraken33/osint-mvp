"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Download,
  HelpCircle,
  MapPin,
  Search,
  Trees,
} from "lucide-react";
import { useLocale } from "@/components/LocaleProvider";
import { trackEvent } from "@/lib/analytics/track";
import { ROUTES } from "@/lib/routes";
import type { Locale } from "@/lib/types";

interface GenealogyLandingCopy {
  badge: string;
  h1: string;
  subtitle: string;
  primaryCta: string;
  demoLink: string;
  trustStrip: string[];
  featuresHeading: string;
  featuresSub: string;
  features: Array<{ id: string; title: string; desc: string }>;
  archivesHeading: string;
  archivesSub: string;
  archives: Array<{ name: string; scope: string }>;
  stepsHeading: string;
  steps: Array<{ num: string; title: string; desc: string }>;
  faqHeading: string;
  faq: Array<{ q: string; a: string }>;
  bottomTitle: string;
  bottomSub: string;
  bottomCta: string;
}

const COPY: Record<Locale, GenealogyLandingCopy> = {
  ru: {
    badge: "Семейное дерево до 4 поколений • Архивы и GEDCOM",
    h1: "Соберите генеалогическое дерево и найдите следы предков в архивах",
    subtitle:
      "Интерактивный редактор родословной с живым поиском по открытым базам: узнайте происхождение фамилий, историю родных городов, найдите упоминания предков и скачайте готовое дерево в стандартном формате GEDCOM.",
    primaryCta: "Собрать семейное дерево бесплатно",
    demoLink: "Посмотреть пример исследования",
    trustStrip: [
      "Визуальное дерево до 4 поколений без регистрации",
      "Поиск по OpenList, ГВАР 1914–1918, WikiTree и CompGen",
      "Бесплатный экспорт родословной в GEDCOM (.ged)",
    ],
    featuresHeading: "Что даёт исследование родословной в Roots Radar",
    featuresSub:
      "Объединяем удобный конструктор дерева, историческую географию и автоматический поиск по открытым архивам.",
    features: [
      {
        id: "tree",
        title: "Визуальное дерево до 4 поколений",
        desc: "Добавляйте родителей, бабушек, дедушек и прадедов по материнской и отцовской линиям в один клик — частичные имена и неизвестные даты не мешают.",
      },
      {
        id: "surname",
        title: "Архивные написания и код фамилии",
        desc: "Автоматически генерируем варианты фамилии на кириллице, латинице, польском и немецком + фонетический код Daitch-Mokotoff для поиска в зарубежных базах.",
      },
      {
        id: "map",
        title: "История городов и карта миграций",
        desc: "Наносим места рождения предков на карту, показываем исторические названия городов, уездов и губерний, а также куда перевезли метрические книги.",
      },
      {
        id: "gedcom",
        title: "Экспорт в GEDCOM (.ged)",
        desc: "Скачайте собранное дерево в международном формате GEDCOM и откройте его в MyHeritage, Ancestry, FamilySearch, Gramps или любом генеалогическом приложении.",
      },
    ],
    archivesHeading: "Открытые архивные базы, которые проверяются автоматически",
    archivesSub:
      "Вам не нужно вручную вбивать десятки вариантов фамилии на каждом сайте — мы опрашиваем открытые источники параллельно.",
    archives: [
      {
        name: "OpenList (Открытый список)",
        scope: "Крупнейшая база репрессированных, высланных и реабилитированных в СССР",
      },
      {
        name: "ГВАР (1914–1918)",
        scope: "Архивы Первой мировой войны: списки потерь, награждения, карточки раненых",
      },
      {
        name: "WikiTree",
        scope: "Международное открытое генеалогическое дерево с привязкой к источникам",
      },
      {
        name: "CompGen / GenWiki",
        scope: "Европейские и немецкие архивы, списки 1890 года, адресные книги и потери",
      },
    ],
    stepsHeading: "Как начать исследование семьи",
    steps: [
      {
        num: "01",
        title: "Заполните известные ветки дерева",
        desc: "Начните с себя или сразу добавьте родителей, бабушек, дедушек и прадедов — укажите только то, что помните.",
      },
      {
        num: "02",
        title: "Запустите живой поиск по архивам",
        desc: "Система проверит открытые базы, сформирует карту родных мест, варианты фамилий и краткую хронику семьи.",
      },
      {
        num: "03",
        title: "Сохраните GEDCOM или углубите дерево на 1–2 поколения",
        desc: "Скачайте дерево бесплатно, а если захотите дотянуться до XIX века — получите точные архивные фонды и готовые письма-запросы.",
      },
    ],
    faqHeading: "Частые вопросы о генеалогическом дереве и архивах",
    faq: [
      {
        q: "Можно ли построить дерево, если я знаю только часть родственников?",
        a: "Да. Вы можете заполнить даже 1–2 ветки и оставить даты или имена пустыми — редактор и поиск спокойно работают с неполными данными.",
      },
      {
        q: "В каком формате можно скачать готовое семейное дерево?",
        a: "В международном стандарте GEDCOM (.ged). Этот файл совместим с MyHeritage, Ancestry, FamilySearch, Gramps, Geni и другими программами.",
      },
      {
        q: "Бесплатно ли пользоваться конструктором дерева и первичным поиском?",
        a: "Да, конструктор дерева, экспорт GEDCOM и первичный поиск по открытым архивам полностью бесплатны. Платные пакеты (€5 / €15, разово без подписок) нужны только если вы хотите глубокий поиск по областным архивам, готовые письма-запросы и расшифровку старых фото документов.",
      },
    ],
    bottomTitle: "Сохраните историю своей семьи в одном месте",
    bottomSub:
      "Соберите дерево за пару минут, проверьте открытые архивы и скачайте файл GEDCOM бесплатно.",
    bottomCta: "Открыть конструктор дерева",
  },
  uk: {
    badge: "Родинне дерево до 4 поколінь • Архіви та GEDCOM",
    h1: "Зберіть генеалогічне дерево та знайдіть сліди предків в архівах",
    subtitle:
      "Інтерактивний редактор родоводу з живим пошуком у відкритих базах: дізнайтеся походження прізвищ, історію рідних міст, знайдіть згадки про предків і завантажте дерево у форматі GEDCOM.",
    primaryCta: "Зібрати родинне дерево безкоштовно",
    demoLink: "Переглянути приклад дослідження",
    trustStrip: [
      "Візуальне дерево до 4 поколінь без реєстрації",
      "Пошук у OpenList, ГВАР 1914–1918, WikiTree та CompGen",
      "Безкоштовний експорт родоводу в GEDCOM (.ged)",
    ],
    featuresHeading: "Що дає дослідження родоводу в Roots Radar",
    featuresSub:
      "Поєднуємо зручний конструктор дерева, історичну географію та автоматичний пошук у відкритих архівах.",
    features: [
      {
        id: "tree",
        title: "Візуальне дерево до 4 поколінь",
        desc: "Додавайте батьків, бабусь, дідусів і прадідів за материнською та батьківською лініями в один клік.",
      },
      {
        id: "surname",
        title: "Архівні написання та код прізвища",
        desc: "Генеруємо варіанти прізвища кирилицею, латиницею, польською й німецькою + фонетичний код Daitch-Mokotoff.",
      },
      {
        id: "map",
        title: "Історія міст і мапа міграцій",
        desc: "Наносимо місця народження на мапу та показуємо історичні назви й архіви, де зберігаються метричні книги.",
      },
      {
        id: "gedcom",
        title: "Експорт у GEDCOM (.ged)",
        desc: "Завантажте дерево у стандартному форматі GEDCOM для MyHeritage, FamilySearch, Ancestry або Gramps.",
      },
    ],
    archivesHeading: "Відкриті архівні бази, що перевіряються автоматично",
    archivesSub:
      "Ми паралельно опитуємо відкриті історичні бази, щоб ви не витрачали години на ручний перебір написань.",
    archives: [
      {
        name: "OpenList (Відкритий список)",
        scope: "База репресованих, висланих і реабілітованих у ХХ столітті",
      },
      {
        name: "ГВАР (1914–1918)",
        scope: "Архіви Першої світової війни: картки, списки втрат, нагороди",
      },
      {
        name: "WikiTree",
        scope: "Міжнародне відкрите генеалогічне дерево з посиланнями на джерела",
      },
      {
        name: "CompGen / GenWiki",
        scope: "Європейські та німецькі архіви, адресні книги й історичні реєстри",
      },
    ],
    stepsHeading: "Як почати дослідження родоводу",
    steps: [
      {
        num: "01",
        title: "Заповніть відомі гілки дерева",
        desc: "Почніть із себе або одразу додайте батьків, бабусь і дідусів — неповні дані цілком підходять.",
      },
      {
        num: "02",
        title: "Запустіть живий пошук в архівах",
        desc: "Система перевірить відкриті бази, побудує мапу місць і сформує хроніку родини.",
      },
      {
        num: "03",
        title: "Завантажте GEDCOM або поглибте дерево",
        desc: "Збережіть дерево безкоштовно або замовте разовий пошук обласних архівів і листів-запитів.",
      },
    ],
    faqHeading: "Часті запитання про родинне дерево",
    faq: [
      {
        q: "Чи можна побудувати дерево, якщо відома лише частина родичів?",
        a: "Так, достатньо заповнити хоча б одну гілку — дати та невідомі поля можна залишити порожніми.",
      },
      {
        q: "У якому форматі можна завантажити дерево?",
        a: "У міжнародному стандарті GEDCOM (.ged), сумісному з MyHeritage, Ancestry, FamilySearch і Gramps.",
      },
      {
        q: "Чи безкоштовний конструктор дерева?",
        a: "Так, редактор дерева, експорт GEDCOM і первинний пошук по відкритих базах безкоштовні без підписок.",
      },
    ],
    bottomTitle: "Збережіть історію своєї родини в одному місці",
    bottomSub:
      "Зберіть дерево за кілька хвилин, перевірте відкриті архіви та завантажте файл GEDCOM безкоштовно.",
    bottomCta: "Відкрити конструктор дерева",
  },
  en: {
    badge: "4-Generation Family Tree • Live Archives & GEDCOM",
    h1: "Build your family tree and trace your ancestors across European archives",
    subtitle:
      "An interactive 4-generation family tree builder connected to live open historical databases: explore surname origins, historical towns, archival mentions, and export your tree in standard GEDCOM format.",
    primaryCta: "Build Family Tree Free",
    demoLink: "View sample family report",
    trustStrip: [
      "Visual 4-generation tree builder with no sign-up",
      "Live queries across OpenList, GWAR 1914–1918, WikiTree & CompGen",
      "Free standard GEDCOM (.ged) export",
    ],
    featuresHeading: "What you get with Roots Radar Genealogy",
    featuresSub:
      "Combines a clean visual pedigree editor, historical town geography, and automated open-archive search.",
    features: [
      {
        id: "tree",
        title: "4-generation visual pedigree",
        desc: "Map maternal and paternal lines up to great-grandparents in one click—partial names and missing dates work fine.",
      },
      {
        id: "surname",
        title: "Archival spellings & Soundex codes",
        desc: "Automatically generates Cyrillic, Latin, Polish, and German spelling variants plus Daitch-Mokotoff Soundex codes.",
      },
      {
        id: "map",
        title: "Historical town context & migration map",
        desc: "Plots ancestral towns on a map with historical names, administrative regions, and surviving parish archive pointers.",
      },
      {
        id: "gedcom",
        title: "Standard GEDCOM (.ged) export",
        desc: "Download your family tree anytime and import it into MyHeritage, Ancestry, FamilySearch, or Gramps.",
      },
    ],
    archivesHeading: "Public historical databases queried automatically",
    archivesSub:
      "Skip typing dozens of spelling variants manually—we search open registries in parallel.",
    archives: [
      {
        name: "OpenList",
        scope: "Largest open database of 20th-century Soviet repression, exile, and rehabilitation records",
      },
      {
        name: "GWAR (1914–1918)",
        scope: "World War I casualty cards, hospital records, and military award indexes",
      },
      {
        name: "WikiTree",
        scope: "Global collaborative family tree with sourced biographical profiles",
      },
      {
        name: "CompGen / GenWiki",
        scope: "German and Central European address books, 1890 maps, and historical registries",
      },
    ],
    stepsHeading: "How to start your family chronicle",
    steps: [
      {
        num: "01",
        title: "Fill in the branches you know",
        desc: "Start with yourself or jump straight to parents, grandparents, and great-grandparents.",
      },
      {
        num: "02",
        title: "Run live archive search",
        desc: "We query open databases, map ancestral towns, analyze surname origins, and build a family overview.",
      },
      {
        num: "03",
        title: "Export GEDCOM or go 1–2 generations deeper",
        desc: "Download your tree free, or optionally unlock exact regional archive fonds and inquiry letters.",
      },
    ],
    faqHeading: "Genealogy & family tree FAQ",
    faq: [
      {
        q: "Can I build a tree if I only know partial family details?",
        a: "Yes. You can fill in just one or two branches and leave dates or middle names blank.",
      },
      {
        q: "What file format is the family tree export?",
        a: "Standard GEDCOM (.ged), compatible with MyHeritage, Ancestry, FamilySearch, Gramps, and Geni.",
      },
      {
        q: "Is the family tree builder free?",
        a: "Yes—the visual tree editor, GEDCOM download, and initial live archive scan are completely free with no subscription.",
      },
    ],
    bottomTitle: "Preserve your family history in one place",
    bottomSub:
      "Build your tree in minutes, search live archives, and download a standard GEDCOM file for free.",
    bottomCta: "Open Family Tree Builder",
  },
};

export function GenealogyLandingView() {
  const { locale } = useLocale();
  const c = COPY[locale];

  useEffect(() => {
    trackEvent("landing_viewed", { locale, product: "genealogy" });
  }, [locale]);

  const featureIcons = [Trees, Search, MapPin, Download];

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* Hero */}
      <section className="mx-auto max-w-4xl space-y-6 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#B8873B]/35 bg-[#FDF8EE] px-3.5 py-1 text-xs font-bold text-[#8A6120]">
          <Trees className="h-3.5 w-3.5 shrink-0 text-[#B8873B]" aria-hidden="true" />
          <span>{c.badge}</span>
        </div>

        <h1 className="mx-auto max-w-3xl text-[clamp(1.75rem,1.25rem+2.4vw,2.95rem)] font-extrabold leading-[1.12] tracking-tight text-[#172B4D]">
          {c.h1}
        </h1>

        <p className="mx-auto max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          {c.subtitle}
        </p>

        <div className="flex flex-col items-center justify-center gap-3 pt-1 sm:flex-row">
          <Link
            href={ROUTES.genealogy.tree}
            onClick={() =>
              trackEvent("landing_cta_clicked", {
                locale,
                product: "genealogy",
                target: "tree_builder",
              })
            }
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-7 py-3.5 text-sm font-bold text-white shadow-md shadow-[#172B4D]/15 transition hover:bg-[#1E3A68] sm:w-auto sm:text-base"
          >
            <Trees className="h-4 w-4" aria-hidden="true" />
            <span>{c.primaryCta}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          <Link
            href={ROUTES.genealogy.demo}
            onClick={() =>
              trackEvent("demo_report_clicked", {
                locale,
                source: "genealogy_landing",
              })
            }
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-3 text-xs font-bold text-[#172B4D] transition hover:border-[#172B4D] sm:w-auto sm:text-sm"
          >
            <span>{c.demoLink}</span>
          </Link>
        </div>

        <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 pt-2 text-xs text-slate-600">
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
      </section>

      {/* Features */}
      <section aria-labelledby="genealogy-features-heading" className="space-y-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2
            id="genealogy-features-heading"
            className="text-xl font-extrabold text-[#172B4D] sm:text-2xl"
          >
            {c.featuresHeading}
          </h2>
          <p className="mt-1.5 text-xs text-slate-600 sm:text-sm">
            {c.featuresSub}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {c.features.map((feat, idx) => {
            const Icon = featureIcons[idx] ?? BookOpen;
            return (
              <article
                key={feat.id}
                className="rounded-2xl border border-stone-200 bg-white p-6 shadow-2xs"
              >
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FDF8EE] text-[#8A6120]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-3 text-base font-extrabold text-[#172B4D]">
                  {feat.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {feat.desc}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Open Archives */}
      <section
        aria-labelledby="genealogy-archives-heading"
        className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="mx-auto max-w-2xl text-center">
          <h2
            id="genealogy-archives-heading"
            className="text-xl font-extrabold text-[#172B4D] sm:text-2xl"
          >
            {c.archivesHeading}
          </h2>
          <p className="mt-1.5 text-xs text-slate-600 sm:text-sm">
            {c.archivesSub}
          </p>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {c.archives.map((arch) => (
            <div
              key={arch.name}
              className="rounded-xl border border-stone-200/80 bg-[#FAF9F6] p-4"
            >
              <h3 className="text-sm font-extrabold text-[#172B4D]">
                {arch.name}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {arch.scope}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3 Steps */}
      <section aria-labelledby="genealogy-steps-heading" className="space-y-5">
        <h2
          id="genealogy-steps-heading"
          className="text-center text-xl font-extrabold text-[#172B4D] sm:text-2xl"
        >
          {c.stepsHeading}
        </h2>
        <ol className="grid gap-4 md:grid-cols-3">
          {c.steps.map((step) => (
            <li
              key={step.num}
              className="rounded-2xl border border-stone-200 bg-white p-5 shadow-2xs"
            >
              <span className="font-mono text-xs font-bold text-[#B8873B]">
                {step.num}
              </span>
              <h3 className="mt-1.5 text-sm font-extrabold text-[#172B4D] sm:text-base">
                {step.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                {step.desc}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* FAQ */}
      <section
        aria-labelledby="genealogy-faq-heading"
        className="mx-auto max-w-3xl space-y-4"
      >
        <div className="flex items-center justify-center gap-2 text-center">
          <HelpCircle className="h-5 w-5 text-[#B8873B]" aria-hidden="true" />
          <h2
            id="genealogy-faq-heading"
            className="text-xl font-extrabold text-[#172B4D] sm:text-2xl"
          >
            {c.faqHeading}
          </h2>
        </div>
        <div className="space-y-2.5">
          {c.faq.map((item) => (
            <details
              key={item.q}
              className="group rounded-2xl border border-stone-200 bg-white px-5 py-4 shadow-2xs"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold text-[#172B4D] select-none [&::-webkit-details-marker]:hidden [&::marker]:hidden">
                <span>{item.q}</span>
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-3 border-t border-stone-100 pt-3 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="rounded-2xl bg-[#172B4D] p-7 text-center text-white shadow-lg sm:p-10">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#F4D9A6]">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Roots Radar</span>
          </div>
          <h2 className="text-xl font-extrabold sm:text-2xl">
            {c.bottomTitle}
          </h2>
          <p className="text-xs leading-relaxed text-slate-200 sm:text-sm">
            {c.bottomSub}
          </p>
          <Link
            href={ROUTES.genealogy.tree}
            className="mt-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#FDF8EE] px-7 py-3 text-sm font-extrabold text-[#172B4D] transition hover:bg-white"
          >
            <span>{c.bottomCta}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
