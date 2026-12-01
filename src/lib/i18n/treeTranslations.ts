import type { Locale } from "@/lib/types";
import type { LeadMatchStrength, PersonRelation } from "@/lib/tree/treeTypes";

export interface TreeTranslations {
  header: {
    subtitle: string;
    badge: string;
    promisePill: string;
  };
  hero: {
    badge: string;
    title: string;
    subtitle: string;
  };
  relations: Record<PersonRelation, string>;
  fields: {
    firstName: string;
    firstNamePlaceholder: string;
    lastName: string;
    lastNamePlaceholder: string;
    middleName: string;
    middleNamePlaceholder: string;
    birthPlace: string;
    birthPlacePlaceholder: string;
    birthYear: string;
    birthYearPlaceholder: string;
  };
  tree: {
    addParents: string;
    removeParents: string;
    fillExample: string;
    clearTree: string;
    scrollHint: string;
    filledSummary: (peopleCount: number, generations: number) => string;
    hintSub: string;
    validationEmpty: string;
    searchButton: string;
    privacyNote: string;
    errorBanner: string;
  };
  search: {
    title: string;
    subtitle: string;
    checkingSurnames: string;
    steps: [string, string, string, string];
  };
  results: {
    foundBadge: string;
    noLeadsBadge: string;
    foundTitle: string;
    noLeadsTitle: string;
    foundSubtitle: (countriesList: string) => string;
    noLeadsSubtitle: string;
    statRelatives: string;
    statRecords: string;
    statCountries: string;
    analyzedSummary: (peopleCount: number, generations: number) => string;
    aiVerifiedBadge: string;
    lockedBadge: string;
    lockedTitle: string;
    lockedSubtitle: string;
    unlockCta: string;
    unlockedBannerTitle: string;
    unlockedBannerSub: string;
    linkedAncestorLabel: string;
    archiveSourceLabel: string;
    nationalityLabel: string;
    archiveRefLabel: string;
    heritageHintLabel: string;
    openSourceBtn: string;
    matchStrengthLabels: Record<LeadMatchStrength, string>;
    bordersSectionTitle: string;
    leadsSectionTitle: string;
    archivesSectionTitle: string;
    deepLinksSectionTitle: string;
    deepLinksSectionSub: string;
    editTreeBtn: string;
    newTreeBtn: string;
  };
  unlockModal: {
    badge: string;
    title: string;
    subtitle: string;
    includes: string[];
    payButton: string;
    processing: string;
    cancelButton: string;
    guarantee: string;
  };
  disclaimer: string;
}

export const TREE_TRANSLATIONS: Record<Locale, TreeTranslations> = {
  en: {
    header: {
      subtitle: "Family Roots Explorer",
      badge: "LIVE OSINT",
      promisePill: "Free Live Scan • €5 to Unlock",
    },
    hero: {
      badge: "Live Archive Research • Up to 4 Generations",
      title: "Build your family roots and search real historical archives",
      subtitle:
        "Enter your ancestors' names, birthplaces, and approximate birth years — we query live European & post-Soviet archives and 1918–1945 border records.",
    },
    relations: {
      self: "You",
      mother: "Mother",
      father: "Father",
      maternal_gm: "Maternal Grandmother",
      maternal_gf: "Maternal Grandfather",
      paternal_gm: "Paternal Grandmother",
      paternal_gf: "Paternal Grandfather",
      great_gm: "Great-Grandmother",
      great_gf: "Great-Grandfather",
    },
    fields: {
      firstName: "First name",
      firstNamePlaceholder: "e.g. Maria",
      lastName: "Last name",
      lastNamePlaceholder: "e.g. Kowalska",
      middleName: "Middle / patronymic",
      middleNamePlaceholder: "Optional",
      birthPlace: "Birthplace (optional)",
      birthPlacePlaceholder: "e.g. Lviv, Engels",
      birthYear: "Year",
      birthYearPlaceholder: "1932",
    },
    tree: {
      addParents: "+ Add Parents",
      removeParents: "Remove parents",
      fillExample: "Fill Example Family",
      clearTree: "Clear",
      scrollHint: "Scroll sideways to view all branches",
      filledSummary: (peopleCount, generations) =>
        `${peopleCount} ${peopleCount === 1 ? "person" : "people"} entered • ${generations} ${generations === 1 ? "generation" : "generations"}`,
      hintSub:
        "Adding a birthplace & birth year for grandparents unlocks real historical border and local archive matching.",
      validationEmpty:
        "Please enter at least one ancestor name or birthplace before searching.",
      searchButton: "Run Live Archive Search (Free)",
      privacyNote: "Live OpenList, WikiTree & European archive scan • ~10–20 sec",
      errorBanner:
        "Something went wrong while querying live archives. Please try again.",
    },
    search: {
      title: "Running live archival & OSINT research...",
      subtitle:
        "Querying OpenList, WikiTree, historical 1918–1945 borders, and indexed European archives in real time.",
      checkingSurnames: "Researching surnames:",
      steps: [
        "Generating Cyrillic/Latin spelling variants & geocoding birthplaces...",
        "Querying OpenList deportation files & WikiTree genealogy records...",
        "Searching indexed Polish, German, Baltic & regional archival portals...",
        "Verifying real citations & matching citizenship pathways...",
      ],
    },
    results: {
      foundBadge: "LIVE ARCHIVE LEADS FOUND",
      noLeadsBadge: "LIVE SCAN COMPLETE",
      foundTitle: "We found real archival & historical leads for your roots",
      noLeadsTitle: "Live scan finished — refine birthplaces for deeper leads",
      foundSubtitle: (countriesList) =>
        `Our live search uncovered verified archival references, border overlaps, or surname leads connected to ${countriesList}.`,
      noLeadsSubtitle:
        "No direct indexed hits matched these exact names yet. Try adding maiden surnames, birth towns, or approximate years for grandparents.",
      statRelatives: "Verified Leads",
      statRecords: "Sources Checked",
      statCountries: "Countries Matched",
      analyzedSummary: (peopleCount, generations) =>
        `Based on ${peopleCount} ${peopleCount === 1 ? "person" : "people"} across ${generations} ${generations === 1 ? "generation" : "generations"}`,
      aiVerifiedBadge: "AI-Verified Citations",
      lockedBadge: "FULL REPORT LOCKED",
      lockedTitle: "Unlock real archive links & full dossier for €5",
      lockedSubtitle:
        "Reveal exact record titles, clickable source URLs, nationalities, archive case numbers, local archive guides, and pre-filled deep-hunt links.",
      unlockCta: "Unlock Real Report — €5",
      unlockedBannerTitle: "Live Research Report Unlocked (Demo Mode — €0 charged)",
      unlockedBannerSub:
        "Every record and URL below comes from live public archives checked for your tree. Always verify exact kinship via patronymic and birthplace.",
      linkedAncestorLabel: "Tree branch",
      archiveSourceLabel: "Source",
      nationalityLabel: "Recorded nationality",
      archiveRefLabel: "Archive case / fond",
      heritageHintLabel: "Citizenship / heritage clue",
      openSourceBtn: "Open Original Source",
      matchStrengthLabels: {
        exact_lead: "Strong Lead",
        branch_lead: "Surname Branch",
        archive_record: "Archive Record",
      },
      bordersSectionTitle: "Historical 1918–1945 Border Matches",
      leadsSectionTitle: "Real Public Archive & Genealogy Leads",
      archivesSectionTitle: "Where to Request Official Records",
      deepLinksSectionTitle: "Direct Deep-Hunt Portals (Pre-Filled)",
      deepLinksSectionSub:
        "Open these gated archives with your exact surname transliterations & DM Soundex code to check military, evacuation, and Holocaust registries.",
      editTreeBtn: "Edit My Roots Tree",
      newTreeBtn: "Start New Tree",
    },
    unlockModal: {
      badge: "ONE-TIME UNLOCK • €5",
      title: "Unlock Real Archive Leads & Full Dossier",
      subtitle:
        "Reveal every verified source URL, archival reference, border match, and exact local archive guide we found.",
      includes: [
        "Direct clickable URLs to real OpenList, WikiTree & indexed European archive records",
        "Extracted Soviet nationalities, birthplaces, and archive case references where available",
        "Historical 1918–1945 border analysis & citizenship pathway clues",
        "Pre-filled search links for gated portals (Yad Vashem, Pamyat Naroda, Arolsen, JewishGen)",
      ],
      payButton: "Unlock Real Report (Demo — €0)",
      processing: "Unlocking real dossier...",
      cancelButton: "Keep Locked",
      guarantee:
        "Demo Checkout: unlocks your real live-researched dossier immediately without billing a card.",
    },
    disclaimer:
      "Live OSINT research combines OpenList, WikiTree, historical borders, and indexed public archives. Always verify kinship and legal eligibility with official archives or an immigration lawyer.",
  },
  ru: {
    header: {
      subtitle: "Карта семейных корней",
      badge: "LIVE OSINT",
      promisePill: "Бесплатный поиск • €5 за открытие",
    },
    hero: {
      badge: "Живой архивный поиск • до 4 поколений",
      title: "Соберите дерево корней и проверьте реальные архивы Европы",
      subtitle:
        "Укажите имена предков, города и примерные годы рождения — мы проверим открытые архивы (OpenList, WikiTree, европейские фонды) и границы 1918–1945 гг.",
    },
    relations: {
      self: "Вы",
      mother: "Мама",
      father: "Папа",
      maternal_gm: "Бабушка (по маме)",
      maternal_gf: "Дедушка (по маме)",
      paternal_gm: "Бабушка (по папе)",
      paternal_gf: "Дедушка (по папе)",
      great_gm: "Прабабушка",
      great_gf: "Прадедушка",
    },
    fields: {
      firstName: "Имя",
      firstNamePlaceholder: "напр. Мария",
      lastName: "Фамилия",
      lastNamePlaceholder: "напр. Ковальская",
      middleName: "Отчество",
      middleNamePlaceholder: "Необязательно",
      birthPlace: "Город / село (необяз.)",
      birthPlacePlaceholder: "напр. Львов, Энгельс",
      birthYear: "Год",
      birthYearPlaceholder: "1932",
    },
    tree: {
      addParents: "+ Добавить родителей",
      removeParents: "Убрать родителей",
      fillExample: "Заполнить пример семьи",
      clearTree: "Очистить",
      scrollHint: "Прокрутите вбок, чтобы увидеть все ветки",
      filledSummary: (peopleCount, generations) =>
        `Заполнено: ${peopleCount} чел. • Поколений: ${generations}`,
      hintSub:
        "Укажите город и примерный год рождения бабушек/дедушек — это включает проверку исторических границ и местных архивов.",
      validationEmpty:
        "Пожалуйста, введите хотя бы одно имя, фамилию или место рождения.",
      searchButton: "Запустить живой поиск по архивам (Бесплатно)",
      privacyNote: "Реальный поиск OpenList, WikiTree и архивов • ~10–20 сек",
      errorBanner:
        "Не удалось завершить запрос к архивам. Пожалуйста, попробуйте ещё раз.",
    },
    search: {
      title: "Выполняем реальный OSINT-поиск по архивам...",
      subtitle:
        "Проверяем OpenList, WikiTree, исторические границы 1918–1945 гг. и индексированные архивы Европы в реальном времени.",
      checkingSurnames: "Ищем фамилии:",
      steps: [
        "Генерируем кириллические/латинские варианты и геокодируем города...",
        "Запрашиваем карточки OpenList (национальность, дела) и WikiTree...",
        "Ищем упоминания в польских, немецких, балтийских и региональных архивах...",
        "Проверяем реальные ссылки и формируем отчёт по корням...",
      ],
    },
    results: {
      foundBadge: "НАЙДЕНЫ РЕАЛЬНЫЕ ЗАЦЕПКИ",
      noLeadsBadge: "ПОИСК ЗАВЕРШЁН",
      foundTitle: "Найдены реальные архивные и исторические данные по вашим корням",
      noLeadsTitle: "Поиск завершён — добавьте города рождения для точных находок",
      foundSubtitle: (countriesList) =>
        `Живой поиск нашёл реальные архивные упоминания, совпадения по историческим границам или фамильные следы в странах: ${countriesList}.`,
      noLeadsSubtitle:
        "По этим данным пока нет прямых открытых карточек. Попробуйте добавить девичьи фамилии, населённые пункты и примерные годы рождения бабушек/дедушек.",
      statRelatives: "Реальных находок",
      statRecords: "Источников проверено",
      statCountries: "Стран совпало",
      analyzedSummary: (peopleCount, generations) =>
        `Проверено по вашим данным: ${peopleCount} чел., поколений: ${generations}`,
      aiVerifiedBadge: "Проверено с цитатами",
      lockedBadge: "ПОЛНЫЙ ОТЧЁТ СКРЫТ",
      lockedTitle: "Откройте реальные ссылки на архивы и полный отчёт за €5",
      lockedSubtitle:
        "Покажем точные названия записей, прямые ссылки на первоисточники, графу национальности, номера архивных дел и адреса нужных архивов.",
      unlockCta: "Открыть реальный отчёт — €5",
      unlockedBannerTitle: "Живой отчёт открыт (Демо-режим — списано €0)",
      unlockedBannerSub:
        "Все записи и ссылки ниже получены из реальных открытых архивов. Обязательно сверяйте отчество, год и место рождения для подтверждения родства.",
      linkedAncestorLabel: "Ветка дерева",
      archiveSourceLabel: "Источник",
      nationalityLabel: "Национальность в деле",
      archiveRefLabel: "Архивное дело / фонд",
      heritageHintLabel: "Зацепка по гражданству / ЕС",
      openSourceBtn: "Открыть первоисточник",
      matchStrengthLabels: {
        exact_lead: "Сильное совпадение",
        branch_lead: "Фамильная ветка",
        archive_record: "Архивная запись",
      },
      bordersSectionTitle: "Совпадения по историческим границам 1918–1945 гг.",
      leadsSectionTitle: "Найденные записи в открытых архивах и деревьях",
      archivesSectionTitle: "Куда направить официальный запрос в архив",
      deepLinksSectionTitle: "Прямой поиск по закрытым базам (с готовыми запросами)",
      deepLinksSectionSub:
        "Откройте эти порталы с уже подставленной транслитерацией фамилии и кодом Daitch-Mokotoff для проверки военных и эвакуационных списков.",
      editTreeBtn: "Редактировать дерево",
      newTreeBtn: "Начать заново",
    },
    unlockModal: {
      badge: "РАЗОВОЕ ОТКРЫТИЕ • €5",
      title: "Открыть реальные архивные находки и ссылки",
      subtitle:
        "Покажем все проверенные ссылки на первоисточники, номера дел, исторические границы и инструкции по запросам в архивы.",
      includes: [
        "Прямые кликабельные ссылки на реальные записи OpenList, WikiTree и европейских архивов",
        "Извлечённая национальность, место рождения и реквизиты архивных дел (где доступно)",
        "Разбор исторических границ 1918–1945 гг. и зацепок по программам репатриации",
        "Готовые ссылки для ручной проверки в Память народа, Yad Vashem, Arolsen и JewishGen",
      ],
      payButton: "Открыть реальный отчёт (Демо — €0)",
      processing: "Открываем отчёт...",
      cancelButton: "Оставить закрытым",
      guarantee:
        "Демо-режим оплаты: реальный отчёт открывается сразу без привязки карты.",
    },
    disclaimer:
      "Живой OSINT-поиск объединяет OpenList, WikiTree, исторические границы и индексированные открытые архивы. Для подтверждения родства и права на гражданство сверяйте документы с официальными архивами.",
  },
  uk: {
    header: {
      subtitle: "Мапа родинного коріння",
      badge: "LIVE OSINT",
      promisePill: "Безкоштовний пошук • €5 за відкриття",
    },
    hero: {
      badge: "Живий архівний пошук • до 4 поколінь",
      title: "Зберіть дерево коріння та перевірте реальні архіви Європи",
      subtitle:
        "Вкажіть імена предків, міста та приблизні роки народження — ми перевіримо відкриті архіви (OpenList, WikiTree, європейські фонди) та кордони 1918–1945 рр.",
    },
    relations: {
      self: "Ви",
      mother: "Мама",
      father: "Тато",
      maternal_gm: "Бабуся (по мамі)",
      maternal_gf: "Дідусь (по мамі)",
      paternal_gm: "Бабуся (по татові)",
      paternal_gf: "Дідусь (по татові)",
      great_gm: "Прабабуся",
      great_gf: "Прадідусь",
    },
    fields: {
      firstName: "Ім'я",
      firstNamePlaceholder: "напр. Марія",
      lastName: "Прізвище",
      lastNamePlaceholder: "напр. Ковальська",
      middleName: "По батькові",
      middleNamePlaceholder: "Необов'язково",
      birthPlace: "Місто / село (необ.)",
      birthPlacePlaceholder: "напр. Львів, Енгельс",
      birthYear: "Рік",
      birthYearPlaceholder: "1932",
    },
    tree: {
      addParents: "+ Додати батьків",
      removeParents: "Прибрати батьків",
      fillExample: "Заповнити приклад родини",
      clearTree: "Очистити",
      scrollHint: "Прокрутіть убік, щоб побачити всі гілки",
      filledSummary: (peopleCount, generations) =>
        `Заповнено: ${peopleCount} ос. • Поколінь: ${generations}`,
      hintSub:
        "Додайте місто та приблизний рік народження бабусь/дідусів — це вмикає перевірку історичних кордонів і місцевих архівів.",
      validationEmpty:
        "Будь ласка, введіть хоча б одне ім'я, прізвище або місце народження.",
      searchButton: "Запустити живий пошук в архівах (Безкоштовно)",
      privacyNote: "Реальний пошук OpenList, WikiTree та архівів • ~10–20 сек",
      errorBanner:
        "Не вдалося завершити запит до архівів. Будь ласка, спробуйте ще раз.",
    },
    search: {
      title: "Виконуємо реальний OSINT-пошук в архівах...",
      subtitle:
        "Перевіряємо OpenList, WikiTree, історичні кордони 1918–1945 рр. та індексовані архіви Європи в реальному часі.",
      checkingSurnames: "Шукаємо прізвища:",
      steps: [
        "Генеруємо кириличні/латинські варіанти та геокодуємо міста...",
        "Запитуємо картки OpenList (національність, справи) та WikiTree...",
        "Шукаємо згадки в польських, німецьких, балтійських та регіональних архівах...",
        "Перевіряємо реальні посилання та формуємо звіт про коріння...",
      ],
    },
    results: {
      foundBadge: "ЗНАЙДЕНО РЕАЛЬНІ ЗАЧІПКИ",
      noLeadsBadge: "ПОШУК ЗАВЕРШЕНО",
      foundTitle: "Знайдено реальні архівні та історичні дані про ваше коріння",
      noLeadsTitle: "Пошук завершено — додайте міста народження для точніших знахідок",
      foundSubtitle: (countriesList) =>
        `Живий пошук знайшов реальні архівні згадки, збіги за історичними кордонами або сліди прізвищ у країнах: ${countriesList}.`,
      noLeadsSubtitle:
        "За цими даними поки немає прямих відкритих карток. Спробуйте додати дівочі прізвища, населені пункти та приблизні роки народження бабусь/дідусів.",
      statRelatives: "Реальних знахідок",
      statRecords: "Джерел перевірено",
      statCountries: "Країн збіглося",
      analyzedSummary: (peopleCount, generations) =>
        `Перевірено за вашими даними: ${peopleCount} ос., поколінь: ${generations}`,
      aiVerifiedBadge: "Перевірено з посиланнями",
      lockedBadge: "ПОВНИЙ ЗВІТ ПРИХОВАНО",
      lockedTitle: "Відкрийте реальні посилання на архіви та повний звіт за €5",
      lockedSubtitle:
        "Покажемо точні назви записів, прямі посилання на першоджерела, національність, номери архівних справ та контакти потрібних архівів.",
      unlockCta: "Відкрити реальний звіт — €5",
      unlockedBannerTitle: "Живий звіт відкрито (Демо-режим — списано €0)",
      unlockedBannerSub:
        "Усі записи й посилання нижче отримані з реальних відкритих архівів. Обов'язково звіряйте по батькові, рік і місце народження.",
      linkedAncestorLabel: "Гілка дерева",
      archiveSourceLabel: "Джерело",
      nationalityLabel: "Національність у справі",
      archiveRefLabel: "Архівна справа / фонд",
      heritageHintLabel: "Зачіпка щодо громадянства / ЄС",
      openSourceBtn: "Відкрити першоджерело",
      matchStrengthLabels: {
        exact_lead: "Сильний збіг",
        branch_lead: "Гілка прізвища",
        archive_record: "Архівний запис",
      },
      bordersSectionTitle: "Збіги за історичними кордонами 1918–1945 рр.",
      leadsSectionTitle: "Знайдені записи у відкритих архівах і деревах",
      archivesSectionTitle: "Куди звернутися по офіційні документи",
      deepLinksSectionTitle: "Прямий пошук у закритих базах (готові запити)",
      deepLinksSectionSub:
        "Відкрийте ці портали з готовою транслітерацією прізвища та кодом Daitch-Mokotoff для перевірки військових та евакуаційних списків.",
      editTreeBtn: "Редагувати дерево",
      newTreeBtn: "Почати знову",
    },
    unlockModal: {
      badge: "РАЗОВЕ ВІДКРИТТЯ • €5",
      title: "Відкрити реальні архівні знахідки та посилання",
      subtitle:
        "Покажемо всі перевірені посилання на першоджерела, номери справ, історичні кордони та інструкції щодо запитів в архіви.",
      includes: [
        "Прямі клікабельні посилання на реальні записи OpenList, WikiTree та європейських архівів",
        "Витягнута національність, місце народження та реквізити архівних справ (де доступно)",
        "Аналіз історичних кордонів 1918–1945 рр. та програм репатріації",
        "Готові посилання для перевірки в Yad Vashem, Arolsen, JewishGen та інших порталах",
      ],
      payButton: "Відкрити реальний звіт (Демо — €0)",
      processing: "Відкриваємо звіт...",
      cancelButton: "Залишити закритим",
      guarantee:
        "Демо-режим оплати: реальний звіт відкривається одразу без прив'язки картки.",
    },
    disclaimer:
      "Живий OSINT-пошук об'єднує OpenList, WikiTree, історичні кордони та індексовані відкриті архіви. Для підтвердження спорідненості та права на громадянство звіряйте документи з офіційними архівами.",
  },
};
