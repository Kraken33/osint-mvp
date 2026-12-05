"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  FileText,
  Globe2,
  HelpCircle,
  MapPin,
  Search,
} from "lucide-react";
import { Header } from "@/components/Header";
import { useLocale } from "@/components/LocaleProvider";
import { SiteFooter } from "@/components/SiteFooter";
import { trackEvent } from "@/lib/analytics/track";
import { TREE_TRANSLATIONS } from "@/lib/i18n/treeTranslations";
import {
  clearPendingCheckout,
  readLastReportId,
  readPendingCheckout,
} from "@/lib/payments/startCheckout";
import { ROUTES } from "@/lib/routes";
import type { Locale } from "@/lib/types";

interface CountryCard {
  code: string;
  name: string;
  program: string;
  regions: string;
  depth: string;
  language: string;
}

interface FaqItem {
  q: string;
  a: string;
}

interface CitizenshipLandingCopy {
  badge: string;
  h1: string;
  subtitle: string;
  primaryCta: string;
  singleShortcut: string;
  multipleShortcut: string;
  demoLink: string;
  trustStrip: string[];
  modesHeading: string;
  modesSub: string;
  singleCardTitle: string;
  singleCardDesc: string;
  singleCardCta: string;
  multiCardTitle: string;
  multiCardDesc: string;
  multiCardCta: string;
  countriesHeading: string;
  countriesSub: string;
  depthLabel: string;
  languageLabel: string;
  countries: CountryCard[];
  stepsHeading: string;
  steps: Array<{ num: string; title: string; desc: string }>;
  faqHeading: string;
  faq: FaqItem[];
  bottomTitle: string;
  bottomSub: string;
  bottomCta: string;
}

const COPY: Record<Locale, CitizenshipLandingCopy> = {
  ru: {
    badge: "Паспорт ЕС / ВНЖ / Репатриация • Без построения дерева",
    h1: "Проверьте, дают ли корни предков право на паспорт ЕС или ВНЖ",
    subtitle:
      "Укажите одного или нескольких родственников — без сложных деревьев и веток «по маме/по папе». За 60 секунд сверим города с границами 1918–1945 гг., проверим открытые архивы и покажем доступные программы Германии, Польши, Румынии, Израиля, Литвы, Латвии и Венгрии.",
    primaryCta: "Проверить корни бесплатно",
    singleShortcut: "Проверить 1 человека",
    multipleShortcut: "Проверить нескольких человек",
    demoLink: "Посмотреть пример отчёта (Львов · Черновцы · Энгельс)",
    trustStrip: [
      "Бесплатный живой отчёт без регистрации и карты",
      "Проверка по 1 или нескольким людям — без дерева",
      "Исторические границы 1918–1945 гг. и открытые архивы",
    ],
    modesHeading: "Два простых формата проверки",
    modesSub:
      "Не нужно собирать полную родословную схему — просто введите тех предков, о ком помните хотя бы фамилию или город.",
    singleCardTitle: "Проверка по одному человеку",
    singleCardDesc:
      "Идеально, если у вас уже есть конкретная наводка на бабушку, дедушку или прадеда. Занимает 20 секунд.",
    singleCardCta: "Проверить одного предка",
    multiCardTitle: "Проверка по нескольким людям",
    multiCardDesc:
      "Добавьте сразу 2, 3 или больше родственников обычным списком — найдём самую сильную страну и программу среди всех.",
    multiCardCta: "Добавить нескольких предков",
    countriesHeading:
      "Какие программы гражданства и ВНЖ по корням проверяет Roots Radar",
    countriesSub:
      "Даже если город рождения предка сегодня находится в Украине, Беларуси, Молдове, Казахстане или РФ, в 1918–1945 гг. он мог входить в границы стран ЕС или даёт право на этническую репатриацию.",
    depthLabel: "Глубина родства:",
    languageLabel: "Язык:",
    countries: [
      {
        code: "DE",
        name: "Германия",
        program: "Поздние переселенцы (BVFG), § 5 StAG, § 23 AufenthG, Art. 116(2) GG",
        regions: "Поволжье, депортированные немцы СССР, земли Рейха до 1945 г., еврейская линия СНГ",
        depth: "Зависит от трека (до 2–3 поколения или без лимита по реституции)",
        language: "B1 (BVFG), A1 (§ 23) или без языка (§ 5 StAG / Art. 116)",
      },
      {
        code: "PL",
        name: "Польша",
        program: "Прямое гражданство II RP (1920–1939) и Карта Поляка",
        regions: "Львов, Брест, Гродно, Ивано-Франковск, Тернополь, Луцк, Ровно, Вильнюс",
        depth: "Прямое — без лимита; Карта Поляка — до дедушки/бабушки или 2 прапредков",
        language: "Прямое — без экзамена; Карта Поляка — собеседование (~B1)",
      },
      {
        code: "RO",
        name: "Румыния",
        program: "Восстановление гражданства по статье 11 (Великая Румыния 1918–1940)",
        regions: "Молдова (Бессарабия), Черновицкая область, юг Одесской области (Буджак)",
        depth: "До 3-го колена (включая прабабушек и прадедушек)",
        language: "Сертификат B1 (с переходными сроками 2025–2027)",
      },
      {
        code: "IL",
        name: "Израиль",
        program: "Закон о возвращении (Алия, § 4A)",
        regions: "Страны бывшего СССР, Черта оседлости, эвакуация 1941–1945",
        depth: "До 3-го поколения (достаточно 1 еврейского дедушки или бабушки)",
        language: "Иврит до получения гражданства не требуется",
      },
      {
        code: "LT",
        name: "Литва",
        program: "Восстановление гражданства 1918–1940 гг.",
        regions: "Межвоенная Литва (Каунас, Клайпеда, Шяуляй, Паневежис)",
        depth: "До 3-го колена (при выезде/депортации до 11.03.1990)",
        language: "Языковой экзамен не требуется",
      },
      {
        code: "LV",
        name: "Латвия",
        program: "Гражданство потомков граждан на 17.06.1940 (вкл. линию изгнанников)",
        regions: "Рига, Даугавпилс, Лиепая и вся территория Латвии 1919–1940",
        depth: "Потомки граждан 1940 года",
        language: "Без экзамена для линии изгнанников",
      },
      {
        code: "HU",
        name: "Венгрия",
        program: "Упрощённая натурализация (§ 4(3))",
        regions: "Историческое Королевство Венгрия, включая Закарпатье (Ужгород, Мукачево, Берегово)",
        depth: "Без жёсткого лимита поколений при непрерывной цепочке",
        language: "Разговорное собеседование на венгерском",
      },
    ],
    stepsHeading: "Как работает проверка корней",
    steps: [
      {
        num: "01",
        title: "Введите 1 или нескольких родственников",
        desc: "Достаточно фамилии (для женщин — девичьей), города или примерного года рождения. Все поля необязательны, дерево строить не нужно.",
      },
      {
        num: "02",
        title: "Сверка границ 1918–1945 и живой поиск в архивах",
        desc: "Накладываем города предков на исторические полигоны Европы, подбираем архивные написания фамилии и проверяем открытые базы (OpenList, ГВАР, WikiTree, CompGen).",
      },
      {
        num: "03",
        title: "Понятный отчёт и план действий",
        desc: "Бесплатно получаете карту границ, найденные записи и предварительные направления. При желании за разовую оплату (€5 / €15) — точные архивные фонды, письма на языке страны и аудит законов 2026 года.",
      },
    ],
    faqHeading: "Частые вопросы о гражданстве и ВНЖ по корням",
    faq: [
      {
        q: "Нужно ли знать точные даты рождения и собирать всё семейное дерево?",
        a: "Нет. Для проверки права на ВНЖ и гражданство достаточно данных одного или нескольких предков: фамилии, города рождения или примерного года. Строить дерево или указывать «по маме/по папе» не требуется.",
      },
      {
        q: "Что делать, если я не знаю, к какой стране относился город предка до 1945 года?",
        a: "Просто введите современное или старое название города (например, Львов, Черновцы, Брест, Энгельс, Кишинёв). Сервис автоматически проверит его по историческим границам 1918–1945 гг. и покажет подходящие программы.",
      },
      {
        q: "Сколько стоит проверка? Есть ли подписки?",
        a: "Первичная проверка полностью бесплатна (до 2 живых сканов в день без карты и регистрации). Расширенные пакеты — это разовая оплата без подписок: €5 за точные архивы, 7 закрытых баз и готовые письма-запросы, или €15 за полное правовое досье 2026 года и маршрут подачи в PDF.",
      },
      {
        q: "Что если на руках нет старых советских справок и свидетельств?",
        a: "Это самый частый случай. В бесплатном отчёте мы ищем первые зацепки в открытых базах, а в архивном пакете находим точный областной или зарубежный архив, где хранятся метрические книги по городу вашего предка, и готовим официальное письмо-запрос.",
      },
    ],
    bottomTitle: "Узнайте свои шансы на второй паспорт или ВНЖ за минуту",
    bottomSub:
      "Без регистрации, без дерева и без навязанных подписок — начните с одного предка или проверьте сразу нескольких.",
    bottomCta: "Перейти к бесплатной проверке",
  },
  uk: {
    badge: "Паспорт ЄС / ПМП / Репатріація • Без побудови дерева",
    h1: "Перевірте, чи дає коріння предків право на паспорт ЄС або ПМП",
    subtitle:
      "Вкажіть одного або кількох родичів — без складних дерев і гілок «по мамі/по татові». За 60 секунд звіримо міста з кордонами 1918–1945 рр., перевіримо відкриті архіви та покажемо програми Німеччини, Польщі, Румунії, Ізраїлю, Литви, Латвії та Угорщини.",
    primaryCta: "Перевірити коріння безкоштовно",
    singleShortcut: "Перевірити 1 людину",
    multipleShortcut: "Перевірити кількох людей",
    demoLink: "Переглянути приклад звіту (Львів · Чернівці · Енгельс)",
    trustStrip: [
      "Безкоштовний живий звіт без реєстрації та картки",
      "Перевірка по 1 або кількох людях — без дерева",
      "Історичні кордони 1918–1945 рр. і відкриті архіви",
    ],
    modesHeading: "Два прості формати перевірки",
    modesSub:
      "Не потрібно збирати повну схему родоводу — просто введіть тих предків, про кого пам'ятаєте хоча б прізвище чи місто.",
    singleCardTitle: "Перевірка по одній людині",
    singleCardDesc:
      "Ідеально, якщо вже є конкретна зачіпка щодо бабусі, дідуся або прадіда. Займає 20 секунд.",
    singleCardCta: "Перевірити одного предка",
    multiCardTitle: "Перевірка по кількох людях",
    multiCardDesc:
      "Додайте 2, 3 чи більше родичів звичайним списком — знайдемо найсильнішу країну та програму серед усіх.",
    multiCardCta: "Додати кількох предків",
    countriesHeading:
      "Які програми громадянства та ПМП за корінням перевіряє Roots Radar",
    countriesSub:
      "Навіть якщо місто народження предка сьогодні в Україні, Білорусі, Молдові чи іншій країні, у 1918–1945 рр. воно могло входити до кордонів країн ЄС.",
    depthLabel: "Глибина споріднення:",
    languageLabel: "Мова:",
    countries: [
      {
        code: "DE",
        name: "Німеччина",
        program: "Пізні переселенці (BVFG), § 5 StAG, § 23 AufenthG, Art. 116(2) GG",
        regions: "Поволжя, депортовані німці, землі до 1945 р., єврейська лінія",
        depth: "Залежить від треку (2–3 покоління або без ліміту за реституцією)",
        language: "B1 (BVFG), A1 (§ 23) або без іспиту (§ 5 StAG / Art. 116)",
      },
      {
        code: "PL",
        name: "Польща",
        program: "Пряме громадянство II RP (1920–1939) та Карта Поляка",
        regions: "Львів, Брест, Гродно, Івано-Франківськ, Тернопіль, Луцьк, Рівне",
        depth: "Пряме — без ліміту; Карта Поляка — до дідуся/бабусі або 2 прапредків",
        language: "Пряме — без іспиту; Карта Поляка — співбесіда (~B1)",
      },
      {
        code: "RO",
        name: "Румунія",
        program: "Відновлення громадянства за статтею 11 (1918–1940)",
        regions: "Молдова (Бессарабія), Чернівецька область, південь Одещини",
        depth: "До 3-го коліна (включно з прабабусями та прадідами)",
        language: "Сертифікат B1 (перехідні строки 2025–2027)",
      },
      {
        code: "IL",
        name: "Ізраїль",
        program: "Закон про повернення (Алія, § 4A)",
        regions: "Колишній СРСР, Смуга осілості, евакуація 1941–1945",
        depth: "До 3-го покоління (достатньо 1 єврейського дідуся або бабусі)",
        language: "Іврит до отримання громадянства не потрібен",
      },
      {
        code: "LT",
        name: "Литва",
        program: "Відновлення громадянства 1918–1940 рр.",
        regions: "Міжвоєнна Литва (Каунас, Клайпеда, Шяуляй)",
        depth: "До 3-го коліна",
        language: "Мовний іспит не потрібен",
      },
      {
        code: "LV",
        name: "Латвія",
        program: "Громадянство нащадків громадян станом на 17.06.1940",
        regions: "Рига, Даугавпілс, Лієпая та вся Латвія 1919–1940",
        depth: "Нащадки громадян 1940 року",
        language: "Без іспиту для лінії вигнанців",
      },
      {
        code: "HU",
        name: "Угорщина",
        program: "Спрощена натуралізація (§ 4(3))",
        regions: "Історична Угорщина, зокрема Закарпаття (Ужгород, Мукачево, Берегове)",
        depth: "Без жорсткого ліміту поколінь",
        language: "Розмовна співбесіда угорською",
      },
    ],
    stepsHeading: "Як працює перевірка коріння",
    steps: [
      {
        num: "01",
        title: "Введіть 1 або кількох родичів",
        desc: "Достатньо прізвища (для жінок — дівочого), міста або приблизного року народження. Будувати дерево не потрібно.",
      },
      {
        num: "02",
        title: "Звірка кордонів 1918–1945 і живий пошук в архівах",
        desc: "Накладаємо міста предків на історичні кордони Європи, підбираємо архівні написання прізвища й перевіряємо відкриті бази.",
      },
      {
        num: "03",
        title: "Зрозумілий звіт і план дій",
        desc: "Безкоштовно отримуєте мапу кордонів, знайдені записи та напрями. За бажанням — разові пакети (€5 / €15) з фондами, листами та правовим аудитом 2026.",
      },
    ],
    faqHeading: "Часті запитання про громадянство та ПМП за корінням",
    faq: [
      {
        q: "Чи потрібно знати точні дати та збирати все сімейне дерево?",
        a: "Ні. Для перевірки права на громадянство достатньо даних одного чи кількох предків: прізвища, міста або приблизного року народження.",
      },
      {
        q: "Скільки коштує перевірка? Чи є підписки?",
        a: "Первинний живий звіт повністю безкоштовний (до 2 перевірок на день без картки). Платні пакети (€5 та €15) — це разова оплата без підписок.",
      },
      {
        q: "Що робити, якщо на руках немає старих довідок?",
        a: "У безкоштовному звіті ви отримаєте перші відкриті зачіпки, а в архівному пакеті ми визначимо точний обласний або закордонний архів і підготуємо офіційний запит.",
      },
    ],
    bottomTitle: "Дізнайтеся свої шанси на другий паспорт або ПМП за хвилину",
    bottomSub:
      "Без реєстрації, без дерева і без підписок — почніть з одного предка або перевірте одразу кількох.",
    bottomCta: "Перейти до безкоштовної перевірки",
  },
  en: {
    badge: "EU Citizenship / Residency / Repatriation • No Tree Required",
    h1: "Check if your ancestors qualify you for EU citizenship or residency",
    subtitle:
      "Enter one or several ancestors in a simple list—no family tree or maternal/paternal branches required. In 60 seconds we match birthplaces against 1918–1945 borders, query live open archives, and check eligibility across Germany, Poland, Romania, Israel, Lithuania, Latvia, and Hungary.",
    primaryCta: "Start Free Eligibility Check",
    singleShortcut: "Check 1 ancestor",
    multipleShortcut: "Check multiple ancestors",
    demoLink: "View sample report (Lviv · Chernivtsi · Engels)",
    trustStrip: [
      "Free live report with no sign-up or card",
      "Check 1 person or a simple list of ancestors — no tree needed",
      "1918–1945 historical borders & live open archives",
    ],
    modesHeading: "Two fast ways to run your check",
    modesSub:
      "Skip complex family-tree diagrams—just enter whichever ancestors you have a surname, town, or approximate year for.",
    singleCardTitle: "Check one ancestor",
    singleCardDesc:
      "Best when you already have a lead on a grandparent or great-grandparent. Takes 20 seconds.",
    singleCardCta: "Check 1 ancestor",
    multiCardTitle: "Check multiple ancestors",
    multiCardDesc:
      "Add 2, 3, or more relatives in a clean list—we scan every line and highlight your strongest country and program.",
    multiCardCta: "Add multiple ancestors",
    countriesHeading:
      "Citizenship & residency-by-descent programs checked by Roots Radar",
    countriesSub:
      "Even if an ancestor's town lies in Ukraine, Belarus, Moldova, or Russia today, it may have belonged to an EU state in 1918–1945 or qualify under ethnic repatriation rules.",
    depthLabel: "Generation limit:",
    languageLabel: "Language:",
    countries: [
      {
        code: "DE",
        name: "Germany",
        program: "Spätaussiedler (BVFG), § 5 StAG, § 23 AufenthG, Art. 116(2) GG",
        regions: "Volga Germans, Soviet deportees, pre-1945 German territories, FSU Jewish track",
        depth: "Depends on track (2nd–3rd gen or unlimited under restitution)",
        language: "B1 (BVFG), A1 (§ 23), or exempt (§ 5 StAG / Art. 116)",
      },
      {
        code: "PL",
        name: "Poland",
        program: "Interwar Citizenship (II RP, 1920–1939) & Karta Polaka",
        regions: "Lviv, Brest, Grodno, Ivano-Frankivsk, Ternopil, Lutsk, Rivne, Vilnius",
        depth: "Direct descent unlimited; Karta Polaka up to grandparent or 2 great-grandparents",
        language: "No test for direct descent; ~B1 interview for Karta Polaka",
      },
      {
        code: "RO",
        name: "Romania",
        program: "Citizenship Restoration — Article 11 (Greater Romania 1918–1940)",
        regions: "Moldova (Bessarabia), Chernivtsi region, Southern Odesa (Budjak)",
        depth: "Up to 3rd degree (great-grandchildren)",
        language: "B1 Romanian certificate (2025–2027 transition rules)",
      },
      {
        code: "IL",
        name: "Israel",
        program: "Law of Return (Aliyah, § 4A)",
        regions: "Former USSR, Pale of Settlement, 1941–1945 evacuation records",
        depth: "Up to 3rd generation (at least one Jewish grandparent)",
        language: "No Hebrew required before citizenship",
      },
      {
        code: "LT",
        name: "Lithuania",
        program: "1918–1940 Citizenship Restoration",
        regions: "Interwar Lithuania (Kaunas, Klaipėda, Šiauliai, Panevėžys)",
        depth: "Up to 3rd degree (departed/deported before Mar 11, 1990)",
        language: "No language exam required",
      },
      {
        code: "LV",
        name: "Latvia",
        program: "June 17, 1940 Citizen & Exile Descendant Restoration",
        regions: "Riga, Daugavpils, Liepāja, and interwar Latvia",
        depth: "Descendants of June 17, 1940 citizens",
        language: "Exempt under the exile-descendant track",
      },
      {
        code: "HU",
        name: "Hungary",
        program: "Simplified Naturalization (§ 4(3))",
        regions: "Historical Kingdom of Hungary including Zakarpattia (Uzhhorod, Mukachevo, Berehove)",
        depth: "No strict generational cutoff with continuous civil chain",
        language: "Conversational Hungarian interview",
      },
    ],
    stepsHeading: "How your roots check works",
    steps: [
      {
        num: "01",
        title: "Enter 1 or more ancestors",
        desc: "A surname (maiden name for women), birthplace, or approximate birth year is enough—all fields are optional and no tree is required.",
      },
      {
        num: "02",
        title: "1918–1945 border match & live archive lookup",
        desc: "We match towns against historical European border polygons, generate archival spelling variants, and search live public records.",
      },
      {
        num: "03",
        title: "Actionable report & next steps",
        desc: "Get your border map, open-archive leads, and preliminary country pathways free. Optional one-time upgrades (€5 / €15) add exact archive fonds, ready letters, and a 2026 legal audit.",
      },
    ],
    faqHeading: "Citizenship & residency by descent FAQ",
    faq: [
      {
        q: "Do I need exact birth dates or a full family tree?",
        a: "No. You only need whatever you remember about one or more ancestors—surname, town, or approximate birth year. No tree diagram or maternal/paternal sorting is required.",
      },
      {
        q: "How much does it cost? Are there subscriptions?",
        a: "Your initial live check is 100% free (up to 2 scans/day, no card required). Optional paid packs (€5 Deep Archive + Letters, €15 Full Legal Dossier) are strictly one-time payments.",
      },
      {
        q: "What if I do not have old birth certificates at home?",
        a: "Most applicants start without certificates. The free scan uncovers open-web leads, while the paid archive pack pinpoints the exact regional archive holding surviving metric books and drafts formal inquiry letters in the archive's language.",
      },
    ],
    bottomTitle: "Check your eligibility for a second passport or EU residency in 60 seconds",
    bottomSub:
      "No sign-up, no tree builder, no subscriptions—start with one ancestor or check several at once.",
    bottomCta: "Start Free Check",
  },
};

export function CitizenshipLandingView() {
  const router = useRouter();
  const { locale } = useLocale();
  const c = COPY[locale];
  const disclaimer = TREE_TRANSLATIONS[locale].disclaimer;

  const [savedReportId, setSavedReportId] = useState<string | null>(null);
  const [paidRecoveryId, setPaidRecoveryId] = useState<string | null>(null);

  useEffect(() => {
    trackEvent("landing_viewed", { locale, product: "citizenship" });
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
      <Header locale={locale} />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-12 px-3 py-6 sm:space-y-16 sm:px-6 sm:py-10">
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
      {/* Hero */}
      <section className="mx-auto max-w-4xl space-y-6 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#2A6F4E]/30 bg-[#EEF7F2] px-3.5 py-1 text-xs font-bold text-[#1E4F38]">
          <Award className="h-3.5 w-3.5 shrink-0 text-[#2A6F4E]" aria-hidden="true" />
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
            href={ROUTES.check}
            onClick={() =>
              trackEvent("landing_cta_clicked", {
                locale,
                product: "citizenship",
                target: "check",
              })
            }
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-7 py-3.5 text-sm font-bold text-white shadow-md shadow-[#172B4D]/15 transition hover:bg-[#1E3A68] sm:w-auto sm:text-base"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>{c.primaryCta}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          <Link
            href={ROUTES.demo}
            onClick={() =>
              trackEvent("demo_report_clicked", {
                locale,
                source: "citizenship_landing",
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

      {/* Countries & Programs (High-value SEO & GEO content) */}
      <section
        aria-labelledby="citizenship-countries-heading"
        className="space-y-6"
      >
        <div className="mx-auto max-w-3xl text-center">
          <h2
            id="citizenship-countries-heading"
            className="text-xl font-extrabold text-[#172B4D] sm:text-2xl"
          >
            {c.countriesHeading}
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
            {c.countriesSub}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {c.countries.map((country) => (
            <article
              key={country.code}
              className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-2xs"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-extrabold text-[#172B4D]">
                    {country.name}
                  </h3>
                  <span className="rounded-md bg-[#F8F7F4] px-2 py-0.5 font-mono text-[11px] font-bold text-[#8A6120]">
                    {country.code}
                  </span>
                </div>
                <p className="text-xs font-semibold text-[#1E4F38]">
                  {country.program}
                </p>
                <p className="flex items-start gap-1.5 text-xs leading-relaxed text-slate-600">
                  <MapPin
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B8873B]"
                    aria-hidden="true"
                  />
                  <span>{country.regions}</span>
                </p>
              </div>
              <dl className="mt-4 space-y-1.5 border-t border-stone-100 pt-3 text-[11px] leading-snug text-slate-600">
                <div>
                  <dt className="inline font-bold text-[#172B4D]">
                    {c.depthLabel}{" "}
                  </dt>
                  <dd className="inline">{country.depth}</dd>
                </div>
                <div>
                  <dt className="inline font-bold text-[#172B4D]">
                    {c.languageLabel}{" "}
                  </dt>
                  <dd className="inline">{country.language}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      </section>

      {/* 3 Steps */}
      <section
        aria-labelledby="citizenship-steps-heading"
        className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <h2
          id="citizenship-steps-heading"
          className="text-center text-xl font-extrabold text-[#172B4D] sm:text-2xl"
        >
          {c.stepsHeading}
        </h2>
        <ol className="mt-6 grid gap-5 md:grid-cols-3">
          {c.steps.map((step) => (
            <li
              key={step.num}
              className="rounded-xl border border-stone-200/80 bg-[#FAF9F6] p-5"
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

      {/* Native <details> FAQ Accordion (non-exclusive, accessible, crawlable) */}
      <section
        aria-labelledby="citizenship-faq-heading"
        className="mx-auto max-w-3xl space-y-4"
      >
        <div className="flex items-center justify-center gap-2 text-center">
          <HelpCircle className="h-5 w-5 text-[#B8873B]" aria-hidden="true" />
          <h2
            id="citizenship-faq-heading"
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
            <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Roots Radar</span>
          </div>
          <h2 className="text-xl font-extrabold sm:text-2xl">
            {c.bottomTitle}
          </h2>
          <p className="text-xs leading-relaxed text-slate-200 sm:text-sm">
            {c.bottomSub}
          </p>
          <Link
            href={ROUTES.check}
            className="mt-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#FDF8EE] px-7 py-3 text-sm font-extrabold text-[#172B4D] transition hover:bg-white"
          >
            <span>{c.bottomCta}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
      </main>
      <SiteFooter locale={locale} disclaimer={disclaimer} />
    </div>
  );
}
