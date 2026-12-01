import type { Locale } from "@/lib/types";
import type {
  LeadMatchStrength,
  PaidReportTier,
  PersonRelation,
} from "@/lib/tree/treeTypes";

export interface PricingTierCopy {
  name: string;
  tagline: string;
  badge?: string;
  eta: string;
  features: string[];
}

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
  pricing: {
    modalBadge: string;
    upgradeModalBadge: string;
    modalTitle: string;
    upgradeModalTitle: string;
    modalSubtitle: string;
    upgradeModalSubtitle: string;
    includedLabel: string;
    upgradeDiffNote: string;
    emailLabel: string;
    emailPlaceholder: string;
    emailHint: string;
    payCta: (eur: number) => string;
    upgradeCta: (diffEur: number) => string;
    processing: string;
    cancelButton: string;
    guarantee: string;
    tiers: Record<PaidReportTier, PricingTierCopy>;
  };
  deepReport: {
    jobRunningTitle: string;
    jobRunningSub: string;
    jobFailedTitle: string;
    retryBtn: string;
    upsellAfterBasicBadge: string;
    upsellAfterBasicTitle: string;
    upsellAfterBasicSub: string;
    upsellToDeepBtn: string;
    upsellToDossierBtn: string;
    upsellAfterDeepTitle: string;
    upsellAfterDeepSub: string;
    upsellDeepToDossierBtn: string;
    deepArchiveTitle: string;
    townHistoriesTitle: string;
    deepFindingsTitle: string;
    lettersTitle: string;
    lettersSub: string;
    copyLetterBtn: string;
    copiedBtn: string;
    dossierTitle: string;
    printPdfBtn: string;
    pathwayAuditsTitle: string;
    chanceLabel: Record<"high" | "medium" | "low", string>;
    languageLabel: string;
    timelineLabel: string;
    blockersLabel: string;
    documentsLabel: string;
    roadmapTitle: string;
    warningsTitle: string;
    citationsTitle: string;
    engineLabel: string;
    actionLabel: string;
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
      promisePill: "Free Live Scan • From €5",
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
      lockedBadge: "REPORT LOCKED • PACKAGES FROM €5",
      lockedTitle: "Choose how deep to unlock your roots report",
      lockedSubtitle:
        "Open your found archive links immediately for €5, or add Deep Archive Research (€10) and a Full Citizenship Dossier (€20).",
      unlockCta: "Choose Plan & Unlock (from €5)",
      unlockedBannerTitle: "Live Research Report Unlocked",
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
    pricing: {
      modalBadge: "CHOOSE YOUR DEPTH • ONE-TIME PAYMENT",
      upgradeModalBadge: "UPGRADE REPORT • PAY ONLY THE DIFFERENCE",
      modalTitle: "Unlock Your Live Archive Report",
      upgradeModalTitle: "Go Deeper With AI Archival & Legal Research",
      modalSubtitle:
        "Start with instant access to all found records (€5) or add multi-engine Deep Research and ready-to-send archive letters.",
      upgradeModalSubtitle:
        "You already unlocked the basic report — upgrade anytime by paying only the price difference.",
      includedLabel: "Already Unlocked",
      upgradeDiffNote: "Pay only the difference from your current plan",
      emailLabel: "Email for deep report delivery (optional)",
      emailPlaceholder: "you@example.com",
      emailHint:
        "Your €5 report opens instantly while Deep Research runs in the background (1–5 min).",
      payCta: (eur) => `Unlock for €${eur} (Demo — €0)`,
      upgradeCta: (diffEur) => `Upgrade for +€${diffEur} (Demo — €0)`,
      processing: "Activating package...",
      cancelButton: "Maybe later",
      guarantee:
        "Demo Checkout: no card is billed. Deep Research runs live immediately on your family tree.",
      tiers: {
        basic: {
          name: "Basic Unlock",
          tagline: "All found records & direct links",
          eta: "Instant",
          features: [
            "Direct links to OpenList, WikiTree & indexed European records",
            "Extracted nationalities, birthplaces & archive case numbers",
            "1918–1945 historical border matches",
            "Pre-filled deep links (Yad Vashem, Pamyat Naroda, Arolsen, JewishGen)",
          ],
        },
        deep_archive: {
          name: "Deep Archive",
          tagline: "Perplexity Deep Research + Archive Letters",
          badge: "MOST POPULAR",
          eta: "Instant + 1–2 min deep pass",
          features: [
            "Everything in Basic Unlock immediately",
            "Deep archival investigation per town & decade (Perplexity Deep Research)",
            "Exact oblast/parish archive trajectories & metric book survival",
            "Personalized ready-to-send archive request letters in local languages",
          ],
        },
        full_dossier: {
          name: "Full Citizenship Dossier",
          tagline: "Perplexity + Google Gemini Deep Research",
          badge: "MAXIMUM DEPTH",
          eta: "Instant + 3–6 min dual deep pass",
          features: [
            "Everything in Deep Archive + letters",
            "Dual-engine verification (Google Gemini Deep Research + Perplexity)",
            "Legal audit of EU/Israel citizenship programs, blockers & timelines",
            "Step-by-step 6–12 month document roadmap + printable PDF dossier",
          ],
        },
      },
    },
    deepReport: {
      jobRunningTitle: "Deep Research is running in the background...",
      jobRunningSub:
        "You can already explore your unlocked archive leads below. New sections will appear automatically as soon as research finishes.",
      jobFailedTitle: "Deep research hit a temporary snag",
      retryBtn: "Retry Deep Research",
      upsellAfterBasicBadge: "WANT TO GO DEEPER?",
      upsellAfterBasicTitle:
        "Turn these leads into exact archive fonds, ready letters & a citizenship plan",
      upsellAfterBasicSub:
        "Upgrade your unlocked report by paying only the difference — keep everything you already opened.",
      upsellToDeepBtn: "Upgrade to Deep Archive (+€5)",
      upsellToDossierBtn: "Upgrade to Full Dossier (+€15)",
      upsellAfterDeepTitle: "Ready for a full legal citizenship roadmap?",
      upsellAfterDeepSub:
        "Add Google Gemini Deep Research legal audit, exact document chain, blockers check & printable PDF plan.",
      upsellDeepToDossierBtn: "Upgrade to Full Citizenship Dossier (+€10)",
      deepArchiveTitle: "Deep Archive Investigation (€10 Tier)",
      townHistoriesTitle: "Ancestral Towns & Where Metric Books Are Held Today",
      deepFindingsTitle: "Deep Archival Findings & Action Items",
      lettersTitle: "Personalized Archive Request Letters",
      lettersSub:
        "Written in the official language of each target archive and pre-filled with your ancestor details. Copy, add your contact info, and send.",
      copyLetterBtn: "Copy Letter",
      copiedBtn: "Copied!",
      dossierTitle: "Full Citizenship & Repatriation Dossier (€20 Tier)",
      printPdfBtn: "Print / Save PDF",
      pathwayAuditsTitle: "Citizenship & Repatriation Legal Audit",
      chanceLabel: {
        high: "Strong Potential",
        medium: "Moderate Potential",
        low: "Exploratory",
      },
      languageLabel: "Language requirement",
      timelineLabel: "Est. timeline",
      blockersLabel: "Key legal blockers to verify",
      documentsLabel: "Required document chain",
      roadmapTitle: "Step-by-Step 6–12 Month Action Roadmap",
      warningsTitle: "Critical Pitfalls & Expert Warnings",
      citationsTitle: "Verified Research Citations",
      engineLabel: "Research engine",
      actionLabel: "Next action",
    },
    unlockModal: {
      badge: "ONE-TIME UNLOCK • FROM €5",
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
      promisePill: "Бесплатный поиск • от €5",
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
      lockedBadge: "ОТЧЁТ СКРЫТ • ПАКЕТЫ ОТ €5",
      lockedTitle: "Выберите глубину отчёта по вашим корням",
      lockedSubtitle:
        "Откройте найденные ссылки сразу за €5, либо добавьте Глубокий архивный поиск (€10) и Полное досье на гражданство (€20).",
      unlockCta: "Выбрать пакет и открыть (от €5)",
      unlockedBannerTitle: "Живой отчёт открыт",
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
    pricing: {
      modalBadge: "ВЫБЕРИТЕ ГЛУБИНУ • РАЗОВАЯ ОПЛАТА",
      upgradeModalBadge: "АПГРЕЙД ОТЧЁТА • ДОПЛАТА ТОЛЬКО РАЗНИЦЫ",
      modalTitle: "Откройте отчёт по вашим корням",
      upgradeModalTitle: "Углубите поиск с ИИ-расследованием архивов и права",
      modalSubtitle:
        "Откройте найденные ссылки мгновенно за €5 или закажите глубокий поиск архивных фондов, готовые письма и план на гражданство.",
      upgradeModalSubtitle:
        "Базовый отчёт уже открыт — вы можете улучшить пакет, доплатив только разницу в цене.",
      includedLabel: "Уже открыто",
      upgradeDiffNote: "Вы доплачиваете только разницу с текущим тарифом",
      emailLabel: "Email для получения глубокого отчёта (необязательно)",
      emailPlaceholder: "you@example.com",
      emailHint:
        "Базовая часть за €5 откроется мгновенно, а глубокое исследование подгрузится в фоне за 1–5 минут.",
      payCta: (eur) => `Открыть за €${eur} (Демо — €0)`,
      upgradeCta: (diffEur) => `Улучшить за +€${diffEur} (Демо — €0)`,
      processing: "Активируем пакет...",
      cancelButton: "Позже",
      guarantee:
        "Демо-режим оплаты: реальные списания не производятся, но глубокий поиск запустится по-настоящему.",
      tiers: {
        basic: {
          name: "Базовый",
          tagline: "Все найденные записи и ссылки",
          eta: "Мгновенно",
          features: [
            "Прямые ссылки на OpenList, WikiTree и индексированные архивы",
            "Национальность, места рождения и номера архивных дел",
            "Проверка исторических границ 1918–1945 гг.",
            "Готовые ссылки в закрытые базы (Память народа, Yad Vashem, Arolsen, JewishGen)",
          ],
        },
        deep_archive: {
          name: "Расширенный архивный",
          tagline: "Perplexity Deep Research + Письма в архивы",
          badge: "ПОПУЛЯРНЫЙ",
          eta: "Сразу + 1–2 мин глубокий поиск",
          features: [
            "Всё из Базового тарифа — открывается мгновенно",
            "Глубокий поиск архивных фондов по городам и сёлам (Perplexity Deep Research)",
            "История переименований и судьба метрических книг после WWII",
            "Готовые персональные письма-запросы в нужные архивы на языке страны",
          ],
        },
        full_dossier: {
          name: "Полное досье на гражданство",
          tagline: "Perplexity + Google Gemini Deep Research",
          badge: "МАКСИМУМ",
          eta: "Сразу + 3–6 мин двойной анализ",
          features: [
            "Всё из Расширенного тарифа + письма в архивы",
            "Двойное ИИ-расследование (Google Gemini Deep Research + Perplexity)",
            "Правовой аудит программ гражданства ЕС/Израиля, блокеры и сроки",
            "Пошаговая дорожная карта на 6–12 мес. + PDF-версия для печати",
          ],
        },
      },
    },
    deepReport: {
      jobRunningTitle: "Глубокое исследование выполняется в фоне...",
      jobRunningSub:
        "Вы уже можете изучать открытые ссылки и записи ниже. Новые разделы появятся автоматически сразу после завершения.",
      jobFailedTitle: "При глубоком поиске произошёл временный сбой",
      retryBtn: "Повторить глубокий поиск",
      upsellAfterBasicBadge: "ХОТИТЕ БОЛЬШЕ ДЕТАЛЕЙ?",
      upsellAfterBasicTitle:
        "Получите точные фонды архивов, готовые письма и план на гражданство",
      upsellAfterBasicSub:
        "Доплатите только разницу от уже открытого Базового отчёта — все текущие находки останутся на месте.",
      upsellToDeepBtn: "Расширенный архивный (+€5)",
      upsellToDossierBtn: "Полное досье на гражданство (+€15)",
      upsellAfterDeepTitle: "Нужен полный правовой план получения гражданства?",
      upsellAfterDeepSub:
        "Добавьте двойной анализ (Google Gemini Deep Research), проверку блокеров, цепочку документов и пошаговую дорожную карту в PDF.",
      upsellDeepToDossierBtn: "Улучшить до Полного досье (+€10)",
      deepArchiveTitle: "Глубокое архивное исследование (Пакет €10)",
      townHistoriesTitle: "Города предков и где сегодня хранятся метрические книги",
      deepFindingsTitle: "Глубокие архивные находки и конкретные шаги",
      lettersTitle: "Персональные письма-запросы в архивы",
      lettersSub:
        "Составлены на официальном языке нужного архива и уже заполнены данными ваших предков. Скопируйте, впишите свои контакты и отправьте.",
      copyLetterBtn: "Скопировать письмо",
      copiedBtn: "Скопировано!",
      dossierTitle: "Полное досье на гражданство и репатриацию (Пакет €20)",
      printPdfBtn: "Печать / Сохранить PDF",
      pathwayAuditsTitle: "Правовой аудит программ гражданства",
      chanceLabel: {
        high: "Высокий потенциал",
        medium: "Средний потенциал",
        low: "Требует проверки",
      },
      languageLabel: "Языковые требования",
      timelineLabel: "Ориентировочный срок",
      blockersLabel: "Ключевые ограничения и блокеры",
      documentsLabel: "Необходимая цепочка документов",
      roadmapTitle: "Пошаговая дорожная карта на 6–12 месяцев",
      warningsTitle: "Важные риски и советы эксперта",
      citationsTitle: "Проверенные источники исследования",
      engineLabel: "Движок исследования",
      actionLabel: "Что сделать",
    },
    unlockModal: {
      badge: "РАЗОВОЕ ОТКРЫТИЕ • ОТ €5",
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
      promisePill: "Безкоштовний пошук • від €5",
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
      lockedBadge: "ЗВІТ ПРИХОВАНО • ПАКЕТИ ВІД €5",
      lockedTitle: "Оберіть глибину звіту про ваше коріння",
      lockedSubtitle:
        "Відкрийте знайдені посилання миттєво за €5 або додайте Глибокий архівний пошук (€10) та Повне досьє на громадянство (€20).",
      unlockCta: "Обрати пакет і відкрити (від €5)",
      unlockedBannerTitle: "Живий звіт відкрито",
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
    pricing: {
      modalBadge: "ОБЕРІТЬ ГЛИБИНУ • РАЗОВА ОПЛАТА",
      upgradeModalBadge: "АПГРЕЙД ЗВІТУ • ДОПЛАТА ЛИШЕ РІЗНИЦІ",
      modalTitle: "Відкрийте звіт про ваше коріння",
      upgradeModalTitle: "Поглибте пошук з ШІ-розслідуванням архівів і права",
      modalSubtitle:
        "Відкрийте знайдені посилання миттєво за €5 або замовте глибокий пошук архівних фондів, готові листи та план на громадянство.",
      upgradeModalSubtitle:
        "Базовий звіт уже відкрито — ви можете покращити пакет, доплативши лише різницю.",
      includedLabel: "Уже відкрито",
      upgradeDiffNote: "Ви доплачуєте лише різницю з поточним тарифом",
      emailLabel: "Email для отримання глибокого звіту (необов'язково)",
      emailPlaceholder: "you@example.com",
      emailHint:
        "Базова частина за €5 відкриється миттєво, а глибоке дослідження підвантажиться у фоні за 1–5 хвилин.",
      payCta: (eur) => `Відкрити за €${eur} (Демо — €0)`,
      upgradeCta: (diffEur) => `Покращити за +€${diffEur} (Демо — €0)`,
      processing: "Активуємо пакет...",
      cancelButton: "Пізніше",
      guarantee:
        "Демо-режим оплати: реальні списання не проводяться, але глибокий пошук запуститься по-справжньому.",
      tiers: {
        basic: {
          name: "Базовий",
          tagline: "Усі знайдені записи та посилання",
          eta: "Миттєво",
          features: [
            "Прямі посилання на OpenList, WikiTree та індексовані архіви",
            "Національність, місця народження та номери архівних справ",
            "Перевірка історичних кордонів 1918–1945 рр.",
            "Готові посилання в закриті бази (Yad Vashem, Arolsen, JewishGen та ін.)",
          ],
        },
        deep_archive: {
          name: "Розширений архівний",
          tagline: "Perplexity Deep Research + Листи в архіви",
          badge: "ПОПУЛЯРНИЙ",
          eta: "Одразу + 1–2 хв глибокий пошук",
          features: [
            "Усе з Базового тарифу — відкривається миттєво",
            "Глибокий пошук архівних фондів по містах і селах (Perplexity Deep Research)",
            "Історія перейменувань і доля метричних книг після WWII",
            "Готові персональні листи-запити в потрібні архіви мовою країни",
          ],
        },
        full_dossier: {
          name: "Повне досьє на громадянство",
          tagline: "Perplexity + Google Gemini Deep Research",
          badge: "МАКСИМУМ",
          eta: "Одразу + 3–6 хв подвійний аналіз",
          features: [
            "Усе з Розширеного тарифу + листи в архіви",
            "Подвійне ШІ-розслідування (Google Gemini Deep Research + Perplexity)",
            "Правовий аудит програм громадянства ЄС/Ізраїлю, блокери та терміни",
            "Покрокова дорожня карта на 6–12 міс. + PDF-версія для друку",
          ],
        },
      },
    },
    deepReport: {
      jobRunningTitle: "Глибоке дослідження виконується у фоні...",
      jobRunningSub:
        "Ви вже можете переглядати відкриті посилання та записи нижче. Нові розділи з'являться автоматично одразу після завершення.",
      jobFailedTitle: "Під час глибокого пошуку стався тимчасовий збій",
      retryBtn: "Повторити глибокий пошук",
      upsellAfterBasicBadge: "ХОЧЕТЕ БІЛЬШЕ ДЕТАЛЕЙ?",
      upsellAfterBasicTitle:
        "Отримайте точні фонди архівів, готові листи та план на громадянство",
      upsellAfterBasicSub:
        "Доплатіть лише різницю від уже відкритого Базового звіту — усі поточні знахідки залишаться.",
      upsellToDeepBtn: "Розширений архівний (+€5)",
      upsellToDossierBtn: "Повне досьє на громадянство (+€15)",
      upsellAfterDeepTitle: "Потрібен повний правовий план отримання громадянства?",
      upsellAfterDeepSub:
        "Додайте подвійний аналіз (Google Gemini Deep Research), перевірку блокерів, ланцюжок документів та покрокову дорожню карту у PDF.",
      upsellDeepToDossierBtn: "Покращити до Повного досьє (+€10)",
      deepArchiveTitle: "Глибоке архівне дослідження (Пакет €10)",
      townHistoriesTitle: "Міста предків і де сьогодні зберігаються метричні книги",
      deepFindingsTitle: "Глибокі архівні знахідки та конкретні кроки",
      lettersTitle: "Персональні листи-запити до архівів",
      lettersSub:
        "Складені офіційною мовою потрібного архіву й уже заповнені даними ваших предків. Скопіюйте, додайте контакти та надішліть.",
      copyLetterBtn: "Скопіювати лист",
      copiedBtn: "Скопійовано!",
      dossierTitle: "Повне досьє на громадянство й репатріацію (Пакет €20)",
      printPdfBtn: "Друк / Зберегти PDF",
      pathwayAuditsTitle: "Правовий аудит програм громадянства",
      chanceLabel: {
        high: "Високий потенціал",
        medium: "Середній потенціал",
        low: "Потребує перевірки",
      },
      languageLabel: "Мовні вимоги",
      timelineLabel: "Орієнтовний термін",
      blockersLabel: "Ключові обмеження та блокери",
      documentsLabel: "Необхідний ланцюжок документів",
      roadmapTitle: "Покрокова дорожня карта на 6–12 місяців",
      warningsTitle: "Важливі ризики та поради експерта",
      citationsTitle: "Перевірені джерела дослідження",
      engineLabel: "Рушій дослідження",
      actionLabel: "Що зробити",
    },
    unlockModal: {
      badge: "РАЗОВЕ ВІДКРИТТЯ • ВІД €5",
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
