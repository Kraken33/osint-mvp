import type { CountryCode, Locale } from "@/lib/types";

export const COUNTRY_META: Record<
  CountryCode,
  { flag: string; names: Record<Locale, string>; accent: string }
> = {
  DE: {
    flag: "🇩🇪",
    names: { en: "Germany", ru: "Германия", uk: "Німеччина" },
    accent: "text-cyan-300 border-cyan-500/40 bg-cyan-500/10",
  },
  IL: {
    flag: "🇮🇱",
    names: { en: "Israel", ru: "Израиль", uk: "Ізраїль" },
    accent: "text-blue-300 border-blue-500/40 bg-blue-500/10",
  },
  RO: {
    flag: "🇷🇴",
    names: { en: "Romania", ru: "Румыния", uk: "Румунія" },
    accent: "text-amber-300 border-amber-500/40 bg-amber-500/10",
  },
  PL: {
    flag: "🇵🇱",
    names: { en: "Poland", ru: "Польша", uk: "Польща" },
    accent: "text-rose-300 border-rose-500/40 bg-rose-500/10",
  },
  HU: {
    flag: "🇭🇺",
    names: { en: "Hungary", ru: "Венгрия", uk: "Угорщина" },
    accent: "text-emerald-300 border-emerald-500/40 bg-emerald-500/10",
  },
  BG: {
    flag: "🇧🇬",
    names: { en: "Bulgaria", ru: "Болгария", uk: "Болгарія" },
    accent: "text-lime-300 border-lime-500/40 bg-lime-500/10",
  },
  LT: {
    flag: "🇱🇹",
    names: { en: "Lithuania", ru: "Литва", uk: "Литва" },
    accent: "text-yellow-300 border-yellow-500/40 bg-yellow-500/10",
  },
  LV: {
    flag: "🇱🇻",
    names: { en: "Latvia", ru: "Латвия", uk: "Латвія" },
    accent: "text-purple-300 border-purple-500/40 bg-purple-500/10",
  },
  GR: {
    flag: "🇬🇷",
    names: { en: "Greece", ru: "Греция", uk: "Греція" },
    accent: "text-sky-300 border-sky-500/40 bg-sky-500/10",
  },
};

export interface Translations {
  brandSub: string;
  freePromisePill: string;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  trustFree: string;
  trustOnlyIfFound: string;
  trustSources: string;
  formTitle: string;
  surnamesLabel: string;
  surnamesPlaceholder: string;
  surnamesHint: string;
  birthplaceLabel: string;
  birthplacePlaceholder: string;
  birthYearLabel: string;
  cluesLabel: string;
  clueGerman: string;
  clueJewish: string;
  cluePolishRomanian: string;
  clueDeportation: string;
  clueIsraelCitizen: string;
  presetsLabel: string;
  scanButton: string;
  scanningLabel: string;
  scanSteps: string[];
  mapTitle: string;
  mapSubtitle: string;
  toggleBorders: string;
  noBordersHit: string;
  freeProofTitle: string;
  openListHits: string;
  ethnicityMentions: string;
  wikiTreeHits: string;
  variantsGenerated: string;
  shareCardBtn: string;
  noMatchTitle: string;
  noMatchSubtitle: string;
  noMatchTips: string[];
  matchPopupBadge: string;
  matchPopupTitle: string;
  matchPopupSubtitle: string;
  matchPopupUnlockBtn: string;
  matchPopupPreviewBtn: string;
  unlockModalBadge: string;
  unlockModalTitle: string;
  unlockModalSubtitle: string;
  unlockIncludes: string[];
  unlockPayBtn: string;
  unlockProcessing: string;
  unlockCancelBtn: string;
  unlockGuarantee: string;
  unlockedBannerTitle: string;
  unlockedBannerSub: string;
  lockedOverlayBadge: string;
  lockedOverlayTitle: string;
  lockedOverlaySub: string;
  lockedOverlayBtn: string;
  pathwaysTitle: string;
  primaryFocusTag: string;
  euBonusTag: string;
  languageLabel: string;
  blockersLabel: string;
  docsLabel: string;
  nextStepsLabel: string;
  liveArchivesTitle: string;
  openListSection: string;
  wikiTreeSection: string;
  nationalityLabel: string;
  birthLabel: string;
  openRecordBtn: string;
  huntPackTitle: string;
  huntPackSub: string;
  soundexLabel: string;
  lettersTitle: string;
  copyLetterBtn: string;
  copiedBtn: string;
  shareModalTitle: string;
  shareHideSurname: string;
  shareDownloadBtn: string;
  closeLabel: string;
  disclaimer: string;
  confidenceLabels: Record<"high" | "medium" | "low", string>;
  wizard: {
    step1Label: string;
    step2Label: string;
    step3Label: string;
    step1Title: string;
    step1Subtitle: string;
    firstNameLabel: string;
    firstNamePlaceholder: string;
    lastNameLabel: string;
    lastNamePlaceholder: string;
    addMaidenBtn: string;
    maidenLabel: string;
    maidenPlaceholder: string;
    searchRootsBtn: string;
    searchingLookup: string;
    quickDemosLabel: string;
    step2TitleFound: string;
    step2TitleZero: string;
    step2Subtitle: string;
    cityFilterTitle: string;
    cityFilterPlaceholder: string;
    unknownCityBtn: string;
    suggestedRegionsLabel: string;
    decadeFilterLabel: string;
    allDecadesLabel: string;
    candidatesTitle: string;
    exactMatchBadge: string;
    branchMatchBadge: string;
    noneOfTheseTitle: string;
    noneOfTheseSub: string;
    optionalCluesToggle: string;
    backBtn: string;
    analyzeBenefitsBtn: string;
    step3RefineBtn: string;
    step3NewSearchBtn: string;
  };
}

export const TRANSLATIONS: Record<Locale, Translations> = {
  en: {
    brandSub: "OSINT Ancestry & Passport Radar",
    freePromisePill: "100% Free Scan • Pay Only If Found",
    heroBadge: "Post-Soviet OSINT • Germany, Israel & EU Borders",
    heroTitle: "Do your grandparents’ roots qualify you for a German, Israeli, or EU passport?",
    heroSubtitle:
      "Run a free live scan across 1918–1940 historical border maps, Soviet repression & ethnicity archives, and global genealogy trees. You pay €4.99 only if our radar detects a real lead.",
    trustFree: "Free instant OSINT scan",
    trustOnlyIfFound: "Zero charge if nothing is found",
    trustSources: "Live OpenList + WikiTree + 1918–1940 GeoJSON",
    formTitle: "Start Free Roots Radar Scan",
    surnamesLabel: "Family surnames (yours + mother’s / grandmothers’ maiden names)",
    surnamesPlaceholder: "e.g. Шнайдер, Коган, Schneider",
    surnamesHint: "Separate multiple surnames with commas (Cyrillic or Latin).",
    birthplaceLabel: "Grandparent’s birthplace (city or village)",
    birthplacePlaceholder: "e.g. Черновцы, Одесса, Львов, Саратов",
    birthYearLabel: "Approx. birth year",
    cluesLabel: "Family stories / optional clues",
    clueGerman: "German roots / Volga German",
    clueJewish: "Jewish roots in family",
    cluePolishRomanian: "Polish / Romanian / Bessarabian roots",
    clueDeportation: "WWII evacuation or Soviet deportation",
    clueIsraelCitizen: "Already hold Israeli citizenship",
    presetsLabel: "Try instant live OSINT demos:",
    scanButton: "Scan My Roots for Free",
    scanningLabel: "Running OSINT Radar...",
    scanSteps: [
      "Generating Cyrillic / German / Polish / Daitch-Mokotoff phonetic variants...",
      "Checking 1918–1940 European border polygons...",
      "Querying live Soviet OpenList & WikiTree archives...",
      "Evaluating Germany, Israel & EU citizenship pathways...",
    ],
    mapTitle: "1918–1940 Border Time Machine",
    mapSubtitle: "Toggle interwar borders to see which state controlled your family’s town.",
    toggleBorders: "Show 1918–1940 Borders",
    noBordersHit: "Location lies outside 1918–1940 EU/DE border polygons (check surname & archive hits).",
    freeProofTitle: "Live Scan Summary (Free Proof)",
    openListHits: "OpenList Archive Hits",
    ethnicityMentions: "Ethnicity Records Found",
    wikiTreeHits: "WikiTree Matches",
    variantsGenerated: "Phonetic Variants",
    shareCardBtn: "Export 9:16 TikTok / Story Card",
    noMatchTitle: "No Direct Citizenship Lead Found Yet — €0 Charged",
    noMatchSubtitle:
      "We keep our promise: nothing interesting matched our historical borders or archive databases for this query, so there is nothing to pay for.",
    noMatchTips: [
      "Try adding your mother’s and both grandmothers’ maiden surnames.",
      "Use the exact village or district where your great-grandparents were born before 1945.",
      "Check family stories for WWII evacuation or 1930s–1940s relocations.",
    ],
    matchPopupBadge: "RADAR MATCH DETECTED",
    matchPopupTitle: "We found promising ancestry signals for you!",
    matchPopupSubtitle:
      "Your free scan uncovered real historical matches. Unlock the full unblurred OSINT dossier, exact archive records, and citizenship checklists for a one-time €4.99.",
    matchPopupUnlockBtn: "Unlock Full OSINT Report — €4.99",
    matchPopupPreviewBtn: "Inspect Blurred Preview First",
    unlockModalBadge: "ONE-TIME UNLOCK • NO SUBSCRIPTION",
    unlockModalTitle: "Unlock Your Full Roots Radar Dossier",
    unlockModalSubtitle:
      "You only see this because our live scan found concrete matches. Unlock once to reveal every record and legal checklist.",
    unlockIncludes: [
      "Unmasked Soviet OpenList records (names, birthplaces & nationality tags) + WikiTree links",
      "Full Germany (4 tracks) + Israel + EU Bonus eligibility checklists & legal deadlines",
      "Daitch-Mokotoff Soundex + 1-click search links for Pamyat Naroda, Yad Vashem & Arolsen",
      "Copy-ready archive request letters in Russian & German",
    ],
    unlockPayBtn: "Unlock Now — €4.99 (Demo Mode)",
    unlockProcessing: "Unlocking Dossier...",
    unlockCancelBtn: "Keep Blurred",
    unlockGuarantee: "Prototype Demo: clicks unlock immediately without real card billing.",
    unlockedBannerTitle: "Full OSINT Dossier Unlocked",
    unlockedBannerSub: "All archive records, legal pathways, deep hunt links, and request letters are now visible.",
    lockedOverlayBadge: "SENSITIVE OSINT FINDINGS REDACTED",
    lockedOverlayTitle: "Your matches are ready — unlock to reveal unblurred records",
    lockedOverlaySub: "Free scan promise: you pay €4.99 only because real records or border matches were detected.",
    lockedOverlayBtn: "Unlock Full Report — €4.99",
    pathwaysTitle: "Detected Citizenship & Passport Pathways",
    primaryFocusTag: "MVP Core Focus",
    euBonusTag: "EU Bonus Radar",
    languageLabel: "Language Requirement",
    blockersLabel: "Key Risks & Blockers",
    docsLabel: "Required Archive Documents",
    nextStepsLabel: "Recommended OSINT Next Steps",
    liveArchivesTitle: "Live Archive Hits",
    openListSection: "OpenList (Soviet Repression & Ethnicity Records)",
    wikiTreeSection: "WikiTree (Global Family Tree)",
    nationalityLabel: "Ethnicity / Nationality",
    birthLabel: "Birth",
    openRecordBtn: "Open Source Record",
    huntPackTitle: "1-Click OSINT Deep-Hunt Launchpad",
    huntPackSub: "Auto-transliterated variants + Daitch-Mokotoff Soundex pre-loaded for major closed archives.",
    soundexLabel: "DM Soundex",
    lettersTitle: "Copyable Archive Request Letters",
    copyLetterBtn: "Copy Letter",
    copiedBtn: "Copied!",
    shareModalTitle: "Export 9:16 Social Video / Story Card",
    shareHideSurname: "Hide surname on card (privacy mode)",
    shareDownloadBtn: "Download PNG Card",
    closeLabel: "Close",
    disclaimer:
      "OSINT informational tool only — not formal legal advice. Verify final citizenship eligibility with a licensed immigration attorney or consulate.",
    confidenceLabels: {
      high: "High Signal",
      medium: "Medium Signal",
      low: "Possible Lead",
    },
    wizard: {
      step1Label: "Name & Surname",
      step2Label: "Confirm Person / City",
      step3Label: "Passport Analysis",
      step1Title: "Step 1 — Just enter a name & surname",
      step1Subtitle:
        "Don't know exact dates or towns yet? Start with your name or a grandparent's name — we'll search historical archives first.",
      firstNameLabel: "First Name (yours or ancestor's)",
      firstNamePlaceholder: "e.g. Abram, Maria, Ivan",
      lastNameLabel: "Last Name (Surname)",
      lastNamePlaceholder: "e.g. Schneider, Kogan, Kovalchuk",
      addMaidenBtn: "+ Add mother's or grandmother's maiden surname (optional)",
      maidenLabel: "Maiden / 2nd family surname",
      maidenPlaceholder: "e.g. Weiss, Shapiro",
      searchRootsBtn: "Find Potential Roots (Free)",
      searchingLookup: "Searching archives for matching people...",
      quickDemosLabel: "Or try a 1-click guided demo:",
      step2TitleFound: "Step 2 — Multiple people found. Help narrow down the right match",
      step2TitleZero: "Step 2 — Narrow down by ancestral region (or analyze surname only)",
      step2Subtitle:
        "Select a matching archive person below, or choose a likely city/region where your family lived so we can check 1918–1940 borders & citizenship laws.",
      cityFilterTitle: "Birthplace / Ancestral City (helps distinguish homonyms)",
      cityFilterPlaceholder: "Type city/village (e.g. Chernivtsi, Odesa, Lviv)...",
      unknownCityBtn: "I don't know the city",
      suggestedRegionsLabel: "Most likely regions for this surname:",
      decadeFilterLabel: "Filter matches by birth era:",
      allDecadesLabel: "All years",
      candidatesTitle: "Archive Profiles Found",
      exactMatchBadge: "Exact Name",
      branchMatchBadge: "Family Branch",
      noneOfTheseTitle: "None of these / Analyze by surname & city only",
      noneOfTheseSub: "We'll evaluate surname origin, 1918–1940 borders, and archive clues directly.",
      optionalCluesToggle: "Optional: Add family stories (Jewish, German, deportation...)",
      backBtn: "← Change Name",
      analyzeBenefitsBtn: "Analyze Roots & Passport Benefits →",
      step3RefineBtn: "Edit Person / City",
      step3NewSearchBtn: "New Search",
    },
  },
  ru: {
    brandSub: "OSINT-радар корней и гражданства",
    freePromisePill: "Бесплатный скан • Оплата только при находке",
    heroBadge: "Постсоветский OSINT • Германия, Израиль и границы ЕС",
    heroTitle: "Проверьте, дают ли ваши корни право на паспорт Германии, Израиля или ЕС",
    heroSubtitle:
      "Бесплатный живой поиск по историческим картам 1918–1940 гг., советским архивам с графой «национальность» и генеалогическим базам. Вы платите €4.99 только если радар нашёл реальную зацепку.",
    trustFree: "100% бесплатный скан",
    trustOnlyIfFound: "€0, если совпадений не найдено",
    trustSources: "Живой поиск: OpenList + WikiTree + карты 1918–1940",
    formTitle: "Запустить бесплатный OSINT-скан",
    surnamesLabel: "Фамилии в семье (ваша + девичьи фамилии мамы и бабушек)",
    surnamesPlaceholder: "напр. Шнайдер, Коган, Ковальчук",
    surnamesHint: "Укажите 1–4 фамилии через запятую (кириллица или латиница).",
    birthplaceLabel: "Город или село рождения предков",
    birthplacePlaceholder: "напр. Черновцы, Одесса, Львов, Саратов",
    birthYearLabel: "Примерный год рождения",
    cluesLabel: "Семейные факты (по желанию)",
    clueGerman: "Немецкие корни / поволжские немцы",
    clueJewish: "Еврейские корни в семье",
    cluePolishRomanian: "Польские / румынские / бессарабские корни",
    clueDeportation: "Эвакуация ВОВ или репрессии / депортация",
    clueIsraelCitizen: "Уже есть гражданство Израиля",
    presetsLabel: "Быстрые демо-сценарии с реальным поиском:",
    scanButton: "Проверить корни бесплатно",
    scanningLabel: "Идёт OSINT-сканирование...",
    scanSteps: [
      "Генерируем транслитерацию и коды Daitch-Mokotoff...",
      "Накладываем исторические границы 1918–1940 гг...",
      "Опрашиваем архивы OpenList и WikiTree в реальном времени...",
      "Оцениваем программы Германии, Израиля и стран ЕС...",
    ],
    mapTitle: "Машина времени границ 1918–1940",
    mapSubtitle: "Переключайте исторические границы, чтобы увидеть, какой стране принадлежал город предков.",
    toggleBorders: "Показать границы 1918–1940",
    noBordersHit: "Город находится вне границ ЕС/Германии 1918–1940 (проверьте фамилии и архивы).",
    freeProofTitle: "Результаты бесплатного скана",
    openListHits: "Найдено в OpenList",
    ethnicityMentions: "Упоминаний национальности",
    wikiTreeHits: "Совпадений в WikiTree",
    variantsGenerated: "Вариантов написания",
    shareCardBtn: "Скачать карточку 9:16 для TikTok/Reels",
    noMatchTitle: "Прямых зацепок не найдено — с вас €0",
    noMatchSubtitle:
      "Мы держим слово: для этого запроса радар не нашёл исторических границ или архивных совпадений, поэтому платить не нужно.",
    noMatchTips: [
      "Попробуйте ввести девичьи фамилии матери и обеих бабушек.",
      "Укажите точный город или село рождения прабабушки/прадедушки до 1945 года.",
      "Отметьте семейные факты об эвакуации или депортации в СССР.",
    ],
    matchPopupBadge: "НАЙДЕНЫ СОВПАДЕНИЯ",
    matchPopupTitle: "Радар обнаружил перспективные следы ваших корней!",
    matchPopupSubtitle:
      "Бесплатный скан нашёл реальные исторические зацепки. Откройте полный отчёт без блюра, архивные записи и чек-лист документов всего за €4.99.",
    matchPopupUnlockBtn: "Открыть полный отчёт — €4.99",
    matchPopupPreviewBtn: "Сначала посмотреть размытое превью",
    unlockModalBadge: "РАЗОВЫЙ ДОСТУП • БЕЗ ПОДПИСКИ",
    unlockModalTitle: "Разблокировать полный OSINT-отчёт",
    unlockModalSubtitle:
      "Оплата предлагается только потому, что радар нашёл реальные совпадения. Один платёж открывает весь кейс навсегда.",
    unlockIncludes: [
      "Открытые записи OpenList (ФИО, место рождения, «национальность») и совпадения WikiTree",
      "Пошаговые чек-листы по Германии (4 трека), Израилю и странам ЕС с дедлайнами",
      "Коды Daitch-Mokotoff и прямые ссылки для «Памяти народа», Яд Вашем и Arolsen",
      "Готовые шаблоны запросов в ЗАГС и немецкие архивы (Standesamt / Bundesarchiv)",
    ],
    unlockPayBtn: "Открыть отчёт — €4.99 (Демо-оплата)",
    unlockProcessing: "Открываем отчёт...",
    unlockCancelBtn: "Оставить скрытым",
    unlockGuarantee: "Демо-режим прототипа: кнопка сразу открывает полный отчёт без списания карты.",
    unlockedBannerTitle: "Полный OSINT-отчёт открыт",
    unlockedBannerSub: "Все архивные записи, юридические программы, ссылки и письма-запросы разблокированы.",
    lockedOverlayBadge: "НАЙДЕННЫЕ ДАННЫЕ СКРЫТЫ",
    lockedOverlayTitle: "Найдены зацепки — откройте детали без размытия",
    lockedOverlaySub: "Честное условие: вы платите €4.99 только потому, что мы реально нашли совпадения.",
    lockedOverlayBtn: "Открыть отчёт — €4.99",
    pathwaysTitle: "Возможные программы гражданства и ВНЖ",
    primaryFocusTag: "Основной фокус MVP",
    euBonusTag: "Бонус-радар ЕС",
    languageLabel: "Требование к языку",
    blockersLabel: "Риски и ограничения",
    docsLabel: "Необходимые архивные документы",
    nextStepsLabel: "Следующие шаги OSINT-поиска",
    liveArchivesTitle: "Живые находки в архивах",
    openListSection: "OpenList (база репрессированных и депортированных СССР)",
    wikiTreeSection: "WikiTree (мировое генеалогическое древо)",
    nationalityLabel: "Национальность",
    birthLabel: "Рождение",
    openRecordBtn: "Открыть карточку",
    huntPackTitle: "Пакет OSINT-поиска в 1 клик",
    huntPackSub: "Автоматические варианты фамилий и фонетический код Daitch-Mokotoff для закрытых архивов.",
    soundexLabel: "Код DM Soundex",
    lettersTitle: "Готовые письма-запросы в архивы",
    copyLetterBtn: "Скопировать письмо",
    copiedBtn: "Скопировано!",
    shareModalTitle: "Карточка 9:16 для TikTok / Reels / Stories",
    shareHideSurname: "Скрыть фамилию на карточке (приватность)",
    shareDownloadBtn: "Скачать PNG",
    closeLabel: "Закрыть",
    disclaimer:
      "Информационный OSINT-инструмент, не является юридической консультацией. Окончательное право на гражданство подтверждается консульством или юристом.",
    confidenceLabels: {
      high: "Сильный сигнал",
      medium: "Средний сигнал",
      low: "Возможная зацепка",
    },
    wizard: {
      step1Label: "Имя и фамилия",
      step2Label: "Уточнить человека / город",
      step3Label: "Анализ паспортов",
      step1Title: "Шаг 1 — Просто введите имя и фамилию",
      step1Subtitle:
        "Не знаете точный город или год рождения предков? Начните с имени и фамилии — радар сначала найдёт однофамильцев и подскажет вероятные регионы.",
      firstNameLabel: "Имя (ваше или предка)",
      firstNamePlaceholder: "напр. Абрам, Мария, Иван",
      lastNameLabel: "Фамилия",
      lastNamePlaceholder: "напр. Шнайдер, Коган, Ковальчук",
      addMaidenBtn: "+ Добавить девичью фамилию мамы или бабушки (по желанию)",
      maidenLabel: "Девичья / вторая фамилия в семье",
      maidenPlaceholder: "напр. Вайс, Шапиро",
      searchRootsBtn: "Найти следы корней (Бесплатно)",
      searchingLookup: "Ищем совпадения по архивам...",
      quickDemosLabel: "Или протестируйте в 1 клик:",
      step2TitleFound: "Шаг 2 — Найдено несколько человек. Выберите нужного или уточните город",
      step2TitleZero: "Шаг 2 — Выберите вероятный город предков или проверьте по фамилии",
      step2Subtitle:
        "Отметьте подходящую карточку из архива либо укажите город/регион происхождения — на следующем шаге мы проверим границы 1918–1940 гг. и право на гражданство.",
      cityFilterTitle: "Город / регион рождения предков (помогает выделить нужного человека)",
      cityFilterPlaceholder: "Введите город/село (напр. Черновцы, Одесса, Львов)...",
      unknownCityBtn: "Не знаю город",
      suggestedRegionsLabel: "Вероятные регионы для этой фамилии:",
      decadeFilterLabel: "Фильтр по периоду рождения:",
      allDecadesLabel: "Все годы",
      candidatesTitle: "Найденные профили в архивах",
      exactMatchBadge: "Точное имя",
      branchMatchBadge: "Ветка фамилии",
      noneOfTheseTitle: "Никто из списка / Проверить по фамилии и городу",
      noneOfTheseSub: "Оценим происхождение фамилии, границы 1918–1940 гг. и архивы без привязки к карточке.",
      optionalCluesToggle: "Дополнительно: семейные факты (еврейские, немецкие корни, депортация...)",
      backBtn: "← Изменить имя",
      analyzeBenefitsBtn: "Проверить права на гражданство и льготы →",
      step3RefineBtn: "Уточнить выбор / город",
      step3NewSearchBtn: "Новый поиск",
    },
  },
  uk: {
    brandSub: "OSINT-радар коріння та громадянства",
    freePromisePill: "Безкоштовний скан • Оплата лише за знахідку",
    heroBadge: "Пострадянський OSINT • Німеччина, Ізраїль та кордони ЄС",
    heroTitle: "Перевірте, чи дає ваше коріння право на паспорт Німеччини, Ізраїлю або ЄС",
    heroSubtitle:
      "Безкоштовний живий пошук за історичними мапами 1918–1940 рр., радянськими архівами з графою «національність» та генеалогічними базами. Ви сплачуєте €4.99 лише якщо радар знайшов реальну зачіпку.",
    trustFree: "100% безкоштовний скан",
    trustOnlyIfFound: "€0, якщо збігів не знайдено",
    trustSources: "Живий пошук: OpenList + WikiTree + мапи 1918–1940",
    formTitle: "Запустити безкоштовний OSINT-скан",
    surnamesLabel: "Прізвища в родині (ваше + дівочі прізвища мами й бабусь)",
    surnamesPlaceholder: "напр. Шнайдер, Коган, Ковальчук",
    surnamesHint: "Вкажіть 1–4 прізвища через кому (кирилиця або латиниця).",
    birthplaceLabel: "Місто або село народження предків",
    birthplacePlaceholder: "напр. Чернівці, Одеса, Львів, Саратов",
    birthYearLabel: "Орієнтовний рік народження",
    cluesLabel: "Сімейні факти (за бажанням)",
    clueGerman: "Німецьке коріння / поволзькі німці",
    clueJewish: "Єврейське коріння в родині",
    cluePolishRomanian: "Польське / румунське / бессарабське коріння",
    clueDeportation: "Евакуація ДСВ або репресії / депортація",
    clueIsraelCitizen: "Вже є громадянство Ізраїлю",
    presetsLabel: "Швидкі демо-сценарії з реальним пошуком:",
    scanButton: "Перевірити коріння безкоштовно",
    scanningLabel: "Триває OSINT-сканування...",
    scanSteps: [
      "Генеруємо транслітерацію та коди Daitch-Mokotoff...",
      "Накладаємо історичні кордони 1918–1940 рр...",
      "Опитуємо архіви OpenList та WikiTree в реальному часі...",
      "Оцінюємо програми Німеччини, Ізраїлю та країн ЄС...",
    ],
    mapTitle: "Машина часу кордонів 1918–1940",
    mapSubtitle: "Перемикайте історичні кордони, щоб побачити, якій державі належало місто предків.",
    toggleBorders: "Показати кордони 1918–1940",
    noBordersHit: "Місто поза кордонами ЄС/Німеччини 1918–1940 (перевірте прізвища та архіви).",
    freeProofTitle: "Результати безкоштовного скану",
    openListHits: "Знайдено в OpenList",
    ethnicityMentions: "Згадок національності",
    wikiTreeHits: "Збігів у WikiTree",
    variantsGenerated: "Варіантів написання",
    shareCardBtn: "Завантажити картку 9:16 для TikTok/Reels",
    noMatchTitle: "Прямих зачіпок поки не знайдено — з вас €0",
    noMatchSubtitle:
      "Ми тримаємо слово: для цього запиту радар не виявив історичних кордонів або архівних збігів, тому сплачувати нічого не потрібно.",
    noMatchTips: [
      "Спробуйте додати дівочі прізвища матері та обох бабусь.",
      "Вкажіть точне місто або село народження прабабусі/прадідуся до 1945 року.",
      "Позначте сімейні факти про евакуацію чи депортацію в СРСР.",
    ],
    matchPopupBadge: "ВИЯВЛЕНО ЗБІГИ",
    matchPopupTitle: "Радар знайшов перспективні сліди вашого коріння!",
    matchPopupSubtitle:
      "Безкоштовний скан виявив реальні історичні зачіпки. Відкрийте повний звіт без розмиття, архівні записи та чек-лист документів усього за €4.99.",
    matchPopupUnlockBtn: "Відкрити повний звіт — €4.99",
    matchPopupPreviewBtn: "Спочатку переглянути розмите прев'ю",
    unlockModalBadge: "РАЗОВИЙ ДОСТУП • БЕЗ ПІДПИСКИ",
    unlockModalTitle: "Розблокувати повний OSINT-звіт",
    unlockModalSubtitle:
      "Оплата пропонується лише тому, що радар знайшов реальні збіги. Один платіж відкриває весь кейс.",
    unlockIncludes: [
      "Відкриті записи OpenList (ПІБ, місце народження, «національність») та збіги WikiTree",
      "Покрокові чек-листи щодо Німеччини (4 треки), Ізраїлю та країн ЄС із дедлайнами",
      "Коди Daitch-Mokotoff та прямі посилання для «Пам'ять народу», Яд Вашем і Arolsen",
      "Готові шаблони запитів до РАЦС та німецьких архівів (Standesamt / Bundesarchiv)",
    ],
    unlockPayBtn: "Відкрити звіт — €4.99 (Демо-оплата)",
    unlockProcessing: "Відкриваємо звіт...",
    unlockCancelBtn: "Залишити прихованим",
    unlockGuarantee: "Демо-режим прототипу: кнопка миттєво відкриває повний звіт без списання коштів.",
    unlockedBannerTitle: "Повний OSINT-звіт відкрито",
    unlockedBannerSub: "Усі архівні записи, юридичні програми, посилання та листи-запити розблоковані.",
    lockedOverlayBadge: "ЗНАЙДЕНІ ДАНІ ПРИХОВАНО",
    lockedOverlayTitle: "Знайдено зачіпки — відкрийте деталі без розмиття",
    lockedOverlaySub: "Чесна умова: ви платите €4.99 лише тому, що ми реально знайшли збіги.",
    lockedOverlayBtn: "Відкрити звіт — €4.99",
    pathwaysTitle: "Можливі програми громадянства та ПМП",
    primaryFocusTag: "Основний фокус MVP",
    euBonusTag: "Бонус-радар ЄС",
    languageLabel: "Вимоги до мови",
    blockersLabel: "Ризики та обмеження",
    docsLabel: "Необхідні архівні документи",
    nextStepsLabel: "Наступні кроки OSINT-пошуку",
    liveArchivesTitle: "Живі знахідки в архівах",
    openListSection: "OpenList (база репресованих і депортованих СРСР)",
    wikiTreeSection: "WikiTree (світове генеалогічне дерево)",
    nationalityLabel: "Національність",
    birthLabel: "Народження",
    openRecordBtn: "Відкрити картку",
    huntPackTitle: "Пакет OSINT-пошуку в 1 клік",
    huntPackSub: "Автоматичні варіанти прізвищ і фонетичний код Daitch-Mokotoff для закритих архівів.",
    soundexLabel: "Код DM Soundex",
    lettersTitle: "Готові листи-запити до архівів",
    copyLetterBtn: "Скопіювати лист",
    copiedBtn: "Скопійовано!",
    shareModalTitle: "Картка 9:16 для TikTok / Reels / Stories",
    shareHideSurname: "Приховати прізвище на картці (приватність)",
    shareDownloadBtn: "Завантажити PNG",
    closeLabel: "Закрити",
    disclaimer:
      "Інформаційний OSINT-інструмент, не є юридичною консультацією. Остаточне право на громадянство підтверджується консульством або юристом.",
    confidenceLabels: {
      high: "Сильний сигнал",
      medium: "Середній сигнал",
      low: "Можлива зачіпка",
    },
    wizard: {
      step1Label: "Ім'я та прізвище",
      step2Label: "Уточнити особу / місто",
      step3Label: "Аналіз паспортів",
      step1Title: "Крок 1 — Просто введіть ім'я та прізвище",
      step1Subtitle:
        "Не знаєте точного міста чи року народження предків? Почніть з імені та прізвища — радар спочатку знайде тезок і підкаже ймовірні регіони.",
      firstNameLabel: "Ім'я (ваше або предка)",
      firstNamePlaceholder: "напр. Абрам, Марія, Іван",
      lastNameLabel: "Прізвище",
      lastNamePlaceholder: "напр. Шнайдер, Коган, Ковальчук",
      addMaidenBtn: "+ Додати дівоче прізвище мами або бабусі (за бажанням)",
      maidenLabel: "Дівоче / друге прізвище в родині",
      maidenPlaceholder: "напр. Вайс, Шапіро",
      searchRootsBtn: "Знайти сліди коріння (Безкоштовно)",
      searchingLookup: "Шукаємо збіги в архівах...",
      quickDemosLabel: "Або протестуйте в 1 клік:",
      step2TitleFound: "Крок 2 — Знайдено кілька людей. Оберіть потрібну або уточніть місто",
      step2TitleZero: "Крок 2 — Оберіть ймовірне місто предків або перевірте за прізвищем",
      step2Subtitle:
        "Оберіть відповідну картку з архіву або вкажіть місто/регіон походження — далі ми перевіримо кордони 1918–1940 рр. та право на громадянство.",
      cityFilterTitle: "Місто / регіон народження предків (допомагає вирізнити людину)",
      cityFilterPlaceholder: "Введіть місто/село (напр. Чернівці, Одеса, Львів)...",
      unknownCityBtn: "Не знаю місто",
      suggestedRegionsLabel: "Ймовірні регіони для цього прізвища:",
      decadeFilterLabel: "Фільтр за роками народження:",
      allDecadesLabel: "Усі роки",
      candidatesTitle: "Знайдені профілі в архівах",
      exactMatchBadge: "Точне ім'я",
      branchMatchBadge: "Гілка прізвища",
      noneOfTheseTitle: "Ніхто зі списку / Перевірити за прізвищем і містом",
      noneOfTheseSub: "Оцінимо походження прізвища, кордони 1918–1940 рр. та архіви без прив'язки до картки.",
      optionalCluesToggle: "Додатково: сімейні факти (єврейське, німецьке коріння, депортація...)",
      backBtn: "← Змінити ім'я",
      analyzeBenefitsBtn: "Перевірити права на громадянство та пільги →",
      step3RefineBtn: "Уточнити вибір / місто",
      step3NewSearchBtn: "Новий пошук",
    },
  },
};
