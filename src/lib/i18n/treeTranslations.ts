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
    contextSectionTitle: string;
    notesLabel: string;
    notesPlaceholder: string;
    filesLabel: (maxFiles: number) => string;
    filesButton: string;
    filesHint: (maxFiles: number) => string;
    filesLimitError: (maxFiles: number) => string;
    filesSizeError: string;
    filesPrivacyNote: string;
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
    gapAnalysisBadge: string;
    gapAnalysisTitle: string;
    recommendedNextTitle: string;
    lockedDeepLinksTitle: string;
    lockedDeepLinksSub: string;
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
    userContextTitle: string;
    documentsReviewedTitle: string;
    hypothesesCheckedTitle: string;
    readinessLabels: Record<
      "ready" | "needs_apostille_or_reissue" | "needs_verification",
      string
    >;
    verdictLabels: Record<
      "plausible" | "needs_archive_check" | "conflict_detected",
      string
    >;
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
      promisePill: "Free Live Archive Scan",
    },
    hero: {
      badge: "Live Archive Research • Up to 4 Generations",
      title: "Build your family roots and search historical archives",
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
      parent: "Parent",
      grandparent: "Grandparent",
      great_grandparent: "Great-Grandparent",
      ancestor: "Ancestor",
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
        "Adding a birthplace & birth year for grandparents unlocks historical border and local archive matching.",
      validationEmpty:
        "Please enter at least one ancestor name or birthplace before searching.",
      searchButton: "Run Live Archive Search (Free)",
      privacyNote: "OpenList, GWAR, WikiTree & European archive scan • ~10–20 sec",
      errorBanner:
        "Something went wrong while querying archives. Please try again.",
    },
    search: {
      title: "Searching historical archives & indexes...",
      subtitle:
        "Querying OpenList, GWAR, WikiTree, historical 1918–1945 borders, and indexed European archives.",
      checkingSurnames: "Researching surnames:",
      steps: [
        "Generating Cyrillic/Latin spelling variants & geocoding birthplaces...",
        "Querying OpenList deportation files & WikiTree genealogy records...",
        "Searching indexed Polish, German, Baltic & regional archival portals...",
        "Verifying source citations & matching citizenship pathways...",
      ],
    },
    results: {
      foundBadge: "ARCHIVE LEADS FOUND",
      noLeadsBadge: "ARCHIVE SCAN COMPLETE",
      foundTitle: "We found archival & historical leads for your roots",
      noLeadsTitle: "Scan finished — refine birthplaces for deeper leads",
      foundSubtitle: (countriesList) =>
        `Our search uncovered verified archival references, border overlaps, or surname leads connected to ${countriesList}.`,
      noLeadsSubtitle:
        "No direct indexed hits matched these exact names yet. Try adding maiden surnames, birth towns, or approximate years for grandparents.",
      statRelatives: "Verified Leads",
      statRecords: "Sources Checked",
      statCountries: "Countries Matched",
      analyzedSummary: (peopleCount, generations) =>
        `Based on ${peopleCount} ${peopleCount === 1 ? "person" : "people"} across ${generations} ${generations === 1 ? "generation" : "generations"}`,
      aiVerifiedBadge: "Verified Citations",
      lockedBadge: "REPORT LOCKED • PACKAGES FROM €5",
      lockedTitle: "Choose how deep to unlock your roots report",
      lockedSubtitle:
        "Start with our free open-archive report, or unlock Deep Archive Research (€5) and a Full Citizenship Dossier (€15).",
      unlockCta: "Choose Plan & Unlock (from €5)",
      unlockedBannerTitle: "Free Live Archive Report Ready",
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
      leadsSectionTitle: "Public Archive & Genealogy Leads",
      archivesSectionTitle: "Where to Request Official Records",
      deepLinksSectionTitle: "Direct Deep-Hunt Portals (Pre-Filled)",
      deepLinksSectionSub:
        "Open these gated archives with your exact surname transliterations & DM Soundex code to check military, evacuation, and Holocaust registries.",
      editTreeBtn: "Edit My Family Tree",
      newTreeBtn: "Start New Tree",
    },
    pricing: {
      modalBadge: "DEEP RESEARCH PACKAGES • ONE-TIME PAYMENT",
      upgradeModalBadge: "UPGRADE TO FULL DOSSIER • PAY ONLY THE DIFFERENCE",
      modalTitle: "Go Beyond Public Search With Deep Research",
      upgradeModalTitle: "Upgrade to the Full Citizenship Dossier",
      modalSubtitle:
        "Your initial open-archive report is 100% free. Choose Deep Archive (€5) for exact archive fonds & ready inquiry letters, or Full Citizenship Dossier (€15) for a complete legal roadmap.",
      upgradeModalSubtitle:
        "You already unlocked Deep Archive (€5) — upgrade to the Full Citizenship Dossier by paying only the €10 difference.",
      includedLabel: "Already Unlocked",
      upgradeDiffNote: "Pay only the difference from your current plan",
      emailLabel: "Email for payment receipt & report link",
      emailPlaceholder: "you@example.com",
      emailHint:
        "Required by the payment provider for your receipt and permanent report link.",
      contextSectionTitle: "Add family guesses & historical certificates (optional)",
      notesLabel: "Family legends, guesses & uncertainties",
      notesPlaceholder:
        "e.g. Grandma wasn't sure if he was born in 1928 or 1932; family rumor says deported in 1941; surname might have been spelled with Sch/Sz...",
      filesLabel: (maxFiles) =>
        `Attach historical certificates / photos (up to ${maxFiles} files)`,
      filesButton: "Choose JPG, PNG, WebP or PDF",
      filesHint: (maxFiles) =>
        `Up to ${maxFiles} files, max 4 MB each. We decode old Soviet/European stamps, handwriting, 5th-line ethnicity & act numbers.`,
      filesLimitError: (maxFiles) =>
        `This package allows up to ${maxFiles} files (switch to €15 for up to 5 files).`,
      filesSizeError: "Each file must be 4 MB or smaller (JPG, PNG, WebP, PDF).",
      filesPrivacyNote:
        "Privacy: upload only historical certificates/extracts (no modern passports/IDs). Raw files are analyzed in memory and never stored permanently.",
      payCta: (eur) => `Continue to Checkout — €${eur}`,
      upgradeCta: (diffEur) => `Upgrade to Full Dossier — +€${diffEur}`,
      processing: "Redirecting to secure checkout...",
      cancelButton: "Keep Free Report",
      guarantee:
        "One-time payment via Lava.top (EU/intl cards, MIR & SBP). No subscriptions. Deep Research launches automatically right after payment.",
      tiers: {
        basic: {
          name: "Free Live Report",
          tagline: "Public records & 1918–1945 borders",
          eta: "Free • Instant",
          features: [
            "Direct links to OpenList, WikiTree & indexed European records",
            "Extracted nationalities, birthplaces & archive case numbers",
            "1918–1945 historical border matches",
            "Gap analysis of what to verify next",
          ],
        },
        deep_archive: {
          name: "Deep Archive + Letters",
          tagline: "Deep Archive Search + Official Letters + Review of 2 Docs",
          badge: "MOST POPULAR",
          eta: "30–60 sec deep pass",
          features: [
            "Upload up to 2 old certificates (JPG/PDF) + write family guesses — we decode stamps & check hypotheses",
            "Deep archival investigation per town & decade + surviving metric-book fonds",
            "Personalized ready-to-send archive request letters in DE / PL / RO / RU",
            "7 pre-filled gated archive portals (Arolsen, Yad Vashem, JewishGen, CompGen, Yandex Archive, Pamyat Naroda, Familio)",
          ],
        },
        full_dossier: {
          name: "Full Citizenship Dossier",
          tagline: "Multi-Stage Deep Search + Legal Audit + PDF Roadmap + 5 Docs",
          badge: "MAXIMUM DEPTH",
          eta: "1–2 min deep legal pass",
          features: [
            "Upload up to 5 certificates/military IDs + notes — full consular readiness & spelling-mismatch audit",
            "Everything in Deep Archive + official letters + gated portals",
            "Expanded multi-stage cross-checked search across 2026 statutes, language rules & eligibility blockers",
            "Clear step-by-step document roadmap from first request to filing + printable PDF dossier",
          ],
        },
      },
    },
    deepReport: {
      jobRunningTitle: "Deep Research is running in the background...",
      jobRunningSub:
        "You can keep reading your free live findings below. Deep Research sections will appear automatically as soon as they finish.",
      jobFailedTitle: "Deep research hit a temporary snag",
      retryBtn: "Retry Deep Research",
      gapAnalysisBadge: "RESEARCH NOTE • WHAT'S STILL MISSING",
      gapAnalysisTitle: "Why public records aren't enough yet — and what to dig up next",
      recommendedNextTitle: "Recommended deep-research steps for your tree:",
      lockedDeepLinksTitle: "Pre-Filled Gated Archive Portals (Locked in Free Report)",
      lockedDeepLinksSub:
        "Unlock ready-to-click queries with Cyrillic/Latin variants & Daitch-Mokotoff Soundex for Pamyat Naroda, Yad Vashem, Arolsen Archives, JewishGen, and CompGen 1890 in the €5 Deep Archive package.",
      upsellAfterBasicBadge: "TURN LEADS INTO OFFICIAL DOCUMENTS",
      upsellAfterBasicTitle:
        "Run Deep Research for exact archive fonds, ready letters & a citizenship roadmap",
      upsellAfterBasicSub:
        "Your primary findings above are free to keep. Launch Deep Research to uncover surviving metric-book fonds, official inquiry letters in local languages, and a legal eligibility audit.",
      upsellToDeepBtn: "Deep Archive + Letters (€5)",
      upsellToDossierBtn: "Full Citizenship Dossier (€15)",
      upsellAfterDeepTitle: "Ready for a full legal citizenship roadmap?",
      upsellAfterDeepSub:
        "Add a deep 2026 legal eligibility audit, exact document chain, blockers check & printable PDF plan.",
      upsellDeepToDossierBtn: "Upgrade to Full Citizenship Dossier (+€10)",
      deepArchiveTitle: "Deep Archive Investigation (€5 Tier)",
      townHistoriesTitle: "Ancestral Towns & Where Metric Books Are Held Today",
      deepFindingsTitle: "Deep Archival Findings & Action Items",
      lettersTitle: "Personalized Archive Request Letters",
      lettersSub:
        "Written in the official language of each target archive and pre-filled with your ancestor details. Copy, add your contact info, and send.",
      copyLetterBtn: "Copy Letter",
      copiedBtn: "Copied!",
      dossierTitle: "Full Citizenship & Repatriation Dossier (€15 Tier)",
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
      roadmapTitle: "Step-by-Step Action Roadmap",
      warningsTitle: "Critical Pitfalls & Expert Warnings",
      citationsTitle: "Verified Research Citations",
      engineLabel: "Research engine",
      actionLabel: "Next action",
      userContextTitle: "Analysis of Your Uploaded Certificates & Family Hypotheses",
      documentsReviewedTitle: "Uploaded Historical Documents Review",
      hypothesesCheckedTitle: "Your Family Guesses & Uncertainties Checked",
      readinessLabels: {
        ready: "Strong Consular Evidence",
        needs_apostille_or_reissue: "Needs Apostille / Duplicate",
        needs_verification: "Needs Corroboration",
      },
      verdictLabels: {
        plausible: "Plausible",
        needs_archive_check: "Needs Archive Check",
        conflict_detected: "Discrepancy Noted",
      },
    },
    unlockModal: {
      badge: "ONE-TIME UNLOCK • FROM €5",
      title: "Unlock Archive Leads & Full Dossier",
      subtitle:
        "Reveal every verified source URL, archival reference, border match, and exact local archive guide we found.",
      includes: [
        "Direct clickable URLs to OpenList, WikiTree & indexed European archive records",
        "Extracted Soviet nationalities, birthplaces, and archive case references where available",
        "Historical 1918–1945 border analysis & citizenship pathway clues",
        "Pre-filled search links for gated portals (Yad Vashem, Pamyat Naroda, Arolsen, JewishGen)",
      ],
      payButton: "Unlock Report (Demo — €0)",
      processing: "Unlocking dossier...",
      cancelButton: "Keep Locked",
      guarantee:
        "Demo Checkout: unlocks your researched dossier immediately without billing a card.",
    },
    disclaimer:
      "Live OSINT research combines OpenList, WikiTree, historical borders, and indexed public archives. Always verify kinship and legal eligibility with official archives or an immigration lawyer.",
  },
  ru: {
    header: {
      subtitle: "Карта семейных корней",
      badge: "LIVE OSINT",
      promisePill: "Бесплатный живой поиск",
    },
    hero: {
      badge: "Живой архивный поиск • до 4 поколений",
      title: "Соберите дерево корней и проверьте архивы Европы",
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
      parent: "Родитель",
      grandparent: "Бабушка или дедушка",
      great_grandparent: "Прабабушка или прадедушка",
      ancestor: "Предок",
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
      searchButton: "Запустить поиск по архивам (Бесплатно)",
      privacyNote: "Поиск по OpenList, ГВАР, WikiTree и архивам • ~10–20 сек",
      errorBanner:
        "Не удалось завершить запрос к архивам. Пожалуйста, попробуйте ещё раз.",
    },
    search: {
      title: "Ищем записи в архивах и базах...",
      subtitle:
        "Опрашиваем OpenList, ГВАР, WikiTree, исторические границы 1918–1945 гг. и индексированные архивы Европы.",
      checkingSurnames: "Ищем фамилии:",
      steps: [
        "Генерируем кириллические/латинские варианты и геокодируем города...",
        "Запрашиваем карточки OpenList (национальность, дела) и WikiTree...",
        "Ищем упоминания в польских, немецких, балтийских и региональных архивах...",
        "Проверяем первоисточники и формируем отчёт по корням...",
      ],
    },
    results: {
      foundBadge: "НАЙДЕНЫ АРХИВНЫЕ ЗАЦЕПКИ",
      noLeadsBadge: "ПОИСК ЗАВЕРШЁН",
      foundTitle: "Найдены архивные и исторические данные по вашим корням",
      noLeadsTitle: "Поиск завершён — добавьте города рождения для точных находок",
      foundSubtitle: (countriesList) =>
        `Поиск нашёл архивные упоминания, совпадения по историческим границам или фамильные следы в странах: ${countriesList}.`,
      noLeadsSubtitle:
        "По этим данным пока нет прямых открытых карточек. Попробуйте добавить девичьи фамилии, населённые пункты и примерные годы рождения бабушек/дедушек.",
      statRelatives: "Найдено записей",
      statRecords: "Источников проверено",
      statCountries: "Стран совпало",
      analyzedSummary: (peopleCount, generations) =>
        `Проверено по вашим данным: ${peopleCount} чел., поколений: ${generations}`,
      aiVerifiedBadge: "Проверено с цитатами",
      lockedBadge: "ОТЧЁТ СКРЫТ • ПАКЕТЫ ОТ €5",
      lockedTitle: "Выберите глубину отчёта по вашим корням",
      lockedSubtitle:
        "Базовый отчёт бесплатный — откройте Глубокий архивный поиск (€5) или Полное досье на гражданство (€15).",
      unlockCta: "Выбрать пакет и открыть (от €5)",
      unlockedBannerTitle: "Бесплатный архивный отчёт готов",
      unlockedBannerSub:
        "Все записи и ссылки ниже получены из открытых архивов и баз. Обязательно сверяйте отчество, год и место рождения для подтверждения родства.",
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
      modalBadge: "ГЛУБОКОЕ ИССЛЕДОВАНИЕ • РАЗОВАЯ ОПЛАТА",
      upgradeModalBadge: "АПГРЕЙД ДО ПОЛНОГО ДОСЬЕ • ДОПЛАТА РАЗНИЦЫ",
      modalTitle: "Запустите глубокий поиск архивов и досье на гражданство",
      upgradeModalTitle: "Улучшите отчёт до Полного досье на гражданство",
      modalSubtitle:
        "Первичный отчёт уже открыт бесплатно. Выберите «Расширенный архивный» (€5) ради точных фондов и готовых писем, или «Полное досье» (€15) ради углублённого многоступенчатого поиска, правового аудита и готового маршрута в PDF.",
      upgradeModalSubtitle:
        "У вас уже открыт «Расширенный архивный» (€5) — доплатите только разницу €10 за Полное досье.",
      includedLabel: "Уже открыто",
      upgradeDiffNote: "Вы доплачиваете только разницу с текущим тарифом",
      emailLabel: "Email для чека и постоянной ссылки на отчёт",
      emailPlaceholder: "you@example.com",
      emailHint:
        "Нужен платёжной системе для отправки чека и доступа к вашему отчёту.",
      contextSectionTitle: "Добавьте семейные догадки и фото справок (необязательно)",
      notesLabel: "Ваши догадки, семейные легенды и неточности",
      notesPlaceholder:
        "Напр.: не уверены в годе рождения (1928–1932); бабушка говорила про высылку в 1941 г.; фамилию могли записать через Ш или Щ; село было где-то под Черновцами...",
      filesLabel: (maxFiles) =>
        `Прикрепить фото/PDF справок и свидетельств (до ${maxFiles} файлов)`,
      filesButton: "Выбрать JPG, PNG, WebP или PDF",
      filesHint: (maxFiles) =>
        `До ${maxFiles} файлов (макс. 4 МБ каждый). Мы расшифруем старые печати ЗАГС, почерк, 5-ю графу «национальность» и номера актов.`,
      filesLimitError: (maxFiles) =>
        `В этом пакете можно прикрепить до ${maxFiles} файлов (в пакете €15 — до 5 файлов).`,
      filesSizeError: "Каждый файл должен быть до 4 МБ (форматы JPG, PNG, WebP, PDF).",
      filesPrivacyNote:
        "Приватность: загружайте только исторические справки/свидетельства (без современных паспортов). Файлы анализируются в памяти и не хранятся на сервере.",
      payCta: (eur) => `Перейти к оплате — €${eur}`,
      upgradeCta: (diffEur) => `Улучшить до Полного досье — +€${diffEur}`,
      processing: "Переходим на страницу оплаты...",
      cancelButton: "Остаться на бесплатном отчёте",
      guarantee:
        "Разовая оплата через Lava.top (карты ЕС/мира, МИР и СБП). Без подписок. Deep Research запустится автоматически сразу после оплаты.",
      tiers: {
        basic: {
          name: "Бесплатный отчёт",
          tagline: "Открытые архивы и границы 1918–1945",
          eta: "Бесплатно • Сразу",
          features: [
            "Прямые ссылки на OpenList, WikiTree и индексированные архивы",
            "Национальность, места рождения и номера архивных дел",
            "Проверка исторических границ 1918–1945 гг.",
            "Разбор пробелов: что проверять дальше",
          ],
        },
        deep_archive: {
          name: "Расширенный архивный",
          tagline: "Глубокий поиск по архивам + Письма + разбор до 2 справок",
          badge: "ПОПУЛЯРНЫЙ",
          eta: "30–60 сек глубокий поиск",
          features: [
            "Прикрепите до 2 фото/PDF справок + опишите семейные догадки — мы расшифруем печати и проверим гипотезы",
            "Глубокий поиск архивных фондов по городам/сёлам и судьба метрических книг после WWII",
            "Готовые персональные письма-запросы в нужные архивы на языке страны (DE / PL / RO / RU)",
            "7 готовых запросов в закрытые и профильные базы (Arolsen, Yad Vashem, JewishGen, CompGen, Яндекс Архив, Память Народа, Familio)",
          ],
        },
        full_dossier: {
          name: "Полное досье на гражданство",
          tagline: "Углублённый поиск + правовой аудит + маршрут в PDF + до 5 справок",
          badge: "МАКСИМУМ",
          eta: "1–2 мин углублённый анализ",
          features: [
            "Прикрепите до 5 справок/свидетельств + заметки — юридический аудит документов на пригодность для консульства",
            "Всё из Расширенного тарифа + письма + закрытые базы",
            "Расширенные многоступенчатые методы поиска и перекрёстная сверка законов 2026 года, языка и ограничений",
            "Чёткий пошаговый маршрут от первого запроса до подачи + PDF-версия для печати",
          ],
        },
      },
    },
    deepReport: {
      jobRunningTitle: "Глубокое исследование выполняется в фоне...",
      jobRunningSub:
        "Вы можете продолжать изучать бесплатный отчёт ниже. Новые разделы появятся автоматически сразу после завершения.",
      jobFailedTitle: "При глубоком поиске произошёл временный сбой",
      retryBtn: "Повторить глубокий поиск",
      gapAnalysisBadge: "ВЫВОД ПО ОТЧЁТУ • ЧЕГО НЕ ХВАТАЕТ ДЛЯ ДОКУМЕНТОВ",
      gapAnalysisTitle: "Почему одних открытых баз недостаточно — и что раскопать дальше",
      recommendedNextTitle: "Что именно стоит проверить в глубоком поиске по вашему дереву:",
      lockedDeepLinksTitle: "Готовые запросы в закрытые архивные базы (откроются в пакете €5)",
      lockedDeepLinksSub:
        "В пакете «Расширенный архивный» (€5) откроются готовые ссылки с транслитерацией и кодом Daitch-Mokotoff для Память народа, Yad Vashem, Arolsen Archives, JewishGen и CompGen 1890.",
      upsellAfterBasicBadge: "СЛЕДУЮЩИЙ ШАГ К ДОКУМЕНТАМ И ГРАЖДАНСТВУ",
      upsellAfterBasicTitle:
        "Запустите глубокий поиск: точные архивные фонды, готовые письма и план подачи",
      upsellAfterBasicSub:
        "Первичный отчёт выше полностью бесплатный. Закажите глубокое исследование, чтобы получить конкретные фонды ЗАГС/метрик, письма на языке архива и правовой аудит шансов на гражданство.",
      upsellToDeepBtn: "Расширенный архивный + Письма (€5)",
      upsellToDossierBtn: "Полное досье на гражданство (€15)",
      upsellAfterDeepTitle: "Нужен полный правовой план получения гражданства?",
      upsellAfterDeepSub:
        "Добавьте глубокий правовой аудит по законам 2026 года, проверку блокеров, цепочку документов и пошаговую дорожную карту в PDF.",
      upsellDeepToDossierBtn: "Улучшить до Полного досье (+€10)",
      deepArchiveTitle: "Глубокое архивное исследование (Пакет €5)",
      townHistoriesTitle: "Города предков и где сегодня хранятся метрические книги",
      deepFindingsTitle: "Глубокие архивные находки и конкретные шаги",
      lettersTitle: "Персональные письма-запросы в архивы",
      lettersSub:
        "Составлены на официальном языке нужного архива и уже заполнены данными ваших предков. Скопируйте, впишите свои контакты и отправьте.",
      copyLetterBtn: "Скопировать письмо",
      copiedBtn: "Скопировано!",
      dossierTitle: "Полное досье на гражданство и репатриацию (Пакет €15)",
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
      roadmapTitle: "Пошаговый маршрут действий",
      warningsTitle: "Важные риски и советы эксперта",
      citationsTitle: "Проверенные источники исследования",
      engineLabel: "Движок исследования",
      actionLabel: "Что сделать",
      userContextTitle: "Разбор ваших справок и семейных гипотез",
      documentsReviewedTitle: "Расшифровка приложенных справок",
      hypothesesCheckedTitle: "Проверка ваших догадок и неточностей",
      readinessLabels: {
        ready: "Подходит для подачи",
        needs_apostille_or_reissue: "Нужен дубликат / апостиль",
        needs_verification: "Требует подтверждения",
      },
      verdictLabels: {
        plausible: "Правдоподобно",
        needs_archive_check: "Нужна архивная проверка",
        conflict_detected: "Есть несостыковка",
      },
    },
    unlockModal: {
      badge: "РАЗОВОЕ ОТКРЫТИЕ • ОТ €5",
      title: "Открыть архивные находки и ссылки",
      subtitle:
        "Покажем все проверенные ссылки на первоисточники, номера дел, исторические границы и инструкции по запросам в архивы.",
      includes: [
        "Прямые кликабельные ссылки на записи OpenList, WikiTree и европейских архивов",
        "Извлечённая национальность, место рождения и реквизиты архивных дел (где доступно)",
        "Разбор исторических границ 1918–1945 гг. и зацепок по программам репатриации",
        "Готовые ссылки для ручной проверки в Память народа, Yad Vashem, Arolsen и JewishGen",
      ],
      payButton: "Открыть отчёт (Демо — €0)",
      processing: "Открываем отчёт...",
      cancelButton: "Оставить закрытым",
      guarantee:
        "Демо-режим оплаты: отчёт открывается сразу без привязки карты.",
    },
    disclaimer:
      "Живой OSINT-поиск объединяет OpenList, WikiTree, исторические границы и индексированные открытые архивы. Для подтверждения родства и права на гражданство сверяйте документы с официальными архивами.",
  },
  uk: {
    header: {
      subtitle: "Мапа родинного коріння",
      badge: "LIVE OSINT",
      promisePill: "Безкоштовний живий пошук",
    },
    hero: {
      badge: "Живий архівний пошук • до 4 поколінь",
      title: "Зберіть дерево коріння та перевірте архіви Європи",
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
      parent: "Батько / Мати",
      grandparent: "Бабуся або дідусь",
      great_grandparent: "Прабабуся або прадідусь",
      ancestor: "Предок",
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
      privacyNote: "Пошук в OpenList, ГВАР, WikiTree та архівах • ~10–20 сек",
      errorBanner:
        "Не вдалося завершити запит до архівів. Будь ласка, спробуйте ще раз.",
    },
    search: {
      title: "Шукаємо записи в архівах і базах...",
      subtitle:
        "Опитуємо OpenList, ГВАР, WikiTree, історичні кордони 1918–1945 рр. та індексовані архіви Європи.",
      checkingSurnames: "Шукаємо прізвища:",
      steps: [
        "Генеруємо кириличні/латинські варіанти та геокодуємо міста...",
        "Запитуємо картки OpenList (національність, справи) та WikiTree...",
        "Шукаємо згадки в польських, німецьких, балтійських та регіональних архівах...",
        "Перевіряємо першоджерела та формуємо звіт про коріння...",
      ],
    },
    results: {
      foundBadge: "ЗНАЙДЕНО АРХІВНІ ЗАЧІПКИ",
      noLeadsBadge: "ПОШУК ЗАВЕРШЕНО",
      foundTitle: "Знайдено архівні та історичні дані про ваше коріння",
      noLeadsTitle: "Пошук завершено — додайте міста народження для точніших знахідок",
      foundSubtitle: (countriesList) =>
        `Пошук знайшов архівні згадки, збіги за історичними кордонами або сліди прізвищ у країнах: ${countriesList}.`,
      noLeadsSubtitle:
        "За цими даними поки немає прямих відкритих карток. Спробуйте додати дівочі прізвища, населені пункти та приблизні роки народження бабусь/дідусів.",
      statRelatives: "Знайдено записів",
      statRecords: "Джерел перевірено",
      statCountries: "Країн збіглося",
      analyzedSummary: (peopleCount, generations) =>
        `Перевірено за вашими даними: ${peopleCount} ос., поколінь: ${generations}`,
      aiVerifiedBadge: "Перевірено з посиланнями",
      lockedBadge: "ЗВІТ ПРИХОВАНО • ПАКЕТИ ВІД €5",
      lockedTitle: "Оберіть глибину звіту про ваше коріння",
      lockedSubtitle:
        "Базовий звіт безкоштовний — відкрийте Глибокий архівний пошук (€5) або Повне досьє на громадянство (€15).",
      unlockCta: "Обрати пакет і відкрити (від €5)",
      unlockedBannerTitle: "Безкоштовний архівний звіт готовий",
      unlockedBannerSub:
        "Усі записи й посилання нижче отримані з відкритих архівів і баз. Обов'язково звіряйте по батькові, рік і місце народження.",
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
      modalBadge: "ГЛИБОКЕ ДОСЛІДЖЕННЯ • РАЗОВА ОПЛАТА",
      upgradeModalBadge: "АПГРЕЙД ДО ПОВНОГО ДОСЬЄ • ДОПЛАТА РІЗНИЦІ",
      modalTitle: "Запустіть глибокий пошук архівів і досьє на громадянство",
      upgradeModalTitle: "Покращіть звіт до Повного досьє на громадянство",
      modalSubtitle:
        "Первинний звіт уже відкрито безкоштовно. Оберіть «Розширений архівний» (€5) заради точних фондів і готових листів, або «Повне досьє» (€15) заради поглибленого багатоступеневого пошуку, правового аудиту й готового маршруту у PDF.",
      upgradeModalSubtitle:
        "У вас уже відкрито «Розширений архівний» (€5) — доплатіть лише різницю €10 за Повне досьє.",
      includedLabel: "Уже відкрито",
      upgradeDiffNote: "Ви доплачуєте лише різницю з поточним тарифом",
      emailLabel: "Email для чека та постійного посилання на звіт",
      emailPlaceholder: "you@example.com",
      emailHint:
        "Потрібен платіжній системі для надсилання чека та доступу до вашого звіту.",
      contextSectionTitle: "Додайте сімейні здогадки та фото довідок (необов'язково)",
      notesLabel: "Ваші припущення, сімейні легенди та неточності",
      notesPlaceholder:
        "Напр.: не впевнені у році народження (1928–1932); бабуся казала про висилку в 1941 р.; прізвище могли записати інакше; село було під Чернівцями...",
      filesLabel: (maxFiles) =>
        `Прикріпити фото/PDF довідок і свідоцтв (до ${maxFiles} файлів)`,
      filesButton: "Обрати JPG, PNG, WebP або PDF",
      filesHint: (maxFiles) =>
        `До ${maxFiles} файлів (макс. 4 МБ кожен). Ми розшифруємо старі печатки РАЦС, почерк, графу «національність» і номери актів.`,
      filesLimitError: (maxFiles) =>
        `У цьому пакеті можна прикріпити до ${maxFiles} файлів (у пакеті €15 — до 5 файлів).`,
      filesSizeError: "Кожен файл має бути до 4 МБ (формати JPG, PNG, WebP, PDF).",
      filesPrivacyNote:
        "Приватність: завантажуйте лише історичні довідки/свідоцтва (без сучасних паспортів). Файли аналізуються в пам'яті й не зберігаються на сервері.",
      payCta: (eur) => `Перейти до оплати — €${eur}`,
      upgradeCta: (diffEur) => `Покращити до Повного досьє — +€${diffEur}`,
      processing: "Переходимо на сторінку оплати...",
      cancelButton: "Залишитися на безкоштовному звіті",
      guarantee:
        "Разова оплата через Lava.top (картки ЄС/світу). Без підписок. Deep Research запуститься автоматично одразу після оплати.",
      tiers: {
        basic: {
          name: "Безкоштовний звіт",
          tagline: "Відкриті архіви та кордони 1918–1945",
          eta: "Безкоштовно • Одразу",
          features: [
            "Прямі посилання на OpenList, WikiTree та індексовані архіви",
            "Національність, місця народження та номери архівних справ",
            "Перевірка історичних кордонів 1918–1945 рр.",
            "Аналіз прогалин: що перевіряти далі",
          ],
        },
        deep_archive: {
          name: "Розширений архівний",
          tagline: "Глибокий пошук в архівах + Листи + розбір до 2 довідок",
          badge: "ПОПУЛЯРНИЙ",
          eta: "30–60 сек глибокий пошук",
          features: [
            "Прикріпіть до 2 фото/PDF довідок + опишіть сімейні здогадки — ми розшифруємо печатки й перевіримо гіпотези",
            "Глибокий пошук архівних фондів по містах/селах і доля метричних книг після WWII",
            "Готові персональні листи-запити в потрібні архіви мовою країни (DE / PL / RO / RU)",
            "7 готових запитів у закриті й профільні бази (Arolsen, Yad Vashem, JewishGen, CompGen, Яндекс Архів, Пам'ять Народу, Familio)",
          ],
        },
        full_dossier: {
          name: "Повне досьє на громадянство",
          tagline: "Поглиблений пошук + правовий аудит + маршрут у PDF + до 5 довідок",
          badge: "МАКСИМУМ",
          eta: "1–2 хв поглиблений аналіз",
          features: [
            "Прикріпіть до 5 довідок/свідоцтв + нотатки — юридичний аудит документів на придатність для консульства",
            "Усе з Розширеного тарифу + листи + закриті бази",
            "Розширені багатоступеневі методи пошуку й перехресна звірка законів 2026 року, мови та обмежень",
            "Чіткий покроковий маршрут від першого запиту до подачі + PDF-версія для друку",
          ],
        },
      },
    },
    deepReport: {
      jobRunningTitle: "Глибоке дослідження виконується у фоні...",
      jobRunningSub:
        "Ви можете продовжувати читати безкоштовний звіт нижче. Нові розділи з'являться автоматично одразу після завершення.",
      jobFailedTitle: "Під час глибокого пошуку стався тимчасовий збій",
      retryBtn: "Повторити глибокий пошук",
      gapAnalysisBadge: "ВИСНОВОК ЗА ЗВІТОМ • ЧОГО НЕ ВИСТАЧАЄ ДЛЯ ДОКУМЕНТІВ",
      gapAnalysisTitle: "Чому самих відкритих баз недостатньо — і що з'ясувати далі",
      recommendedNextTitle: "Що саме варто перевірити в глибокому пошуку за вашим деревом:",
      lockedDeepLinksTitle: "Готові запити у закриті архівні бази (відкриються в пакеті €5)",
      lockedDeepLinksSub:
        "У пакеті «Розширений архівний» (€5) відкриються готові посилання з транслітерацією та кодом Daitch-Mokotoff для Yad Vashem, Arolsen Archives, JewishGen та CompGen 1890.",
      upsellAfterBasicBadge: "НАСТУПНИЙ КРОК ДО ДОКУМЕНТІВ ТА ГРОМАДЯНСТВА",
      upsellAfterBasicTitle:
        "Запустіть глибокий пошук: точні архівні фонди, готові листи та план подачі",
      upsellAfterBasicSub:
        "Первинний звіт вище повністю безкоштовний. Замовте глибоке дослідження, щоб отримати конкретні фонди РАЦС/метрик, листи мовою архіву та правовий аудит шансів на громадянство.",
      upsellToDeepBtn: "Розширений архівний + Листи (€5)",
      upsellToDossierBtn: "Повне досьє на громадянство (€15)",
      upsellAfterDeepTitle: "Потрібен повний правовий план отримання громадянства?",
      upsellAfterDeepSub:
        "Додайте глибокий правовий аудит за законами 2026 року, перевірку блокерів, ланцюжок документів та покрокову дорожню карту у PDF.",
      upsellDeepToDossierBtn: "Покращити до Повного досьє (+€10)",
      deepArchiveTitle: "Глибоке архівне дослідження (Пакет €5)",
      townHistoriesTitle: "Міста предків і де сьогодні зберігаються метричні книги",
      deepFindingsTitle: "Глибокі архівні знахідки та конкретні кроки",
      lettersTitle: "Персональні листи-запити до архівів",
      lettersSub:
        "Складені офіційною мовою потрібного архіву й уже заповнені даними ваших предків. Скопіюйте, додайте контакти та надішліть.",
      copyLetterBtn: "Скопіювати лист",
      copiedBtn: "Скопійовано!",
      dossierTitle: "Повне досьє на громадянство й репатріацію (Пакет €15)",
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
      roadmapTitle: "Покроковий маршрут дій",
      warningsTitle: "Важливі ризики та поради експерта",
      citationsTitle: "Перевірені джерела дослідження",
      engineLabel: "Рушій дослідження",
      actionLabel: "Що зробити",
      userContextTitle: "Розбір ваших довідок та сімейних гіпотез",
      documentsReviewedTitle: "Розшифровка прикріплених довідок",
      hypothesesCheckedTitle: "Перевірка ваших здогадок і неточностей",
      readinessLabels: {
        ready: "Підходить для подачі",
        needs_apostille_or_reissue: "Потрібен дублікат / апостиль",
        needs_verification: "Потребує підтвердження",
      },
      verdictLabels: {
        plausible: "Правдоподібно",
        needs_archive_check: "Потрібна архівна перевірка",
        conflict_detected: "Є розбіжність",
      },
    },
    unlockModal: {
      badge: "РАЗОВЕ ВІДКРИТТЯ • ВІД €5",
      title: "Відкрити архівні знахідки та посилання",
      subtitle:
        "Покажемо всі перевірені посилання на першоджерела, номери справ, історичні кордони та інструкції щодо запитів в архіви.",
      includes: [
        "Прямі клікабельні посилання на записи OpenList, WikiTree та європейських архівів",
        "Витягнута національність, місце народження та реквізити архівних справ (де доступно)",
        "Аналіз історичних кордонів 1918–1945 рр. та програм репатріації",
        "Готові посилання для перевірки в Yad Vashem, Arolsen, JewishGen та інших порталах",
      ],
      payButton: "Відкрити звіт (Демо — €0)",
      processing: "Відкриваємо звіт...",
      cancelButton: "Залишити закритим",
      guarantee:
        "Демо-режим оплати: звіт відкривається одразу без прив'язки картки.",
    },
    disclaimer:
      "Живий OSINT-пошук об'єднує OpenList, WikiTree, історичні кордони та індексовані відкриті архіви. Для підтвердження спорідненості та права на громадянство звіряйте документи з офіційними архівами.",
  },
};
