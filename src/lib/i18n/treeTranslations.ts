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
      promisePill: "Free Live Report • Deep Dossier from €10",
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
      leadsSectionTitle: "Real Public Archive & Genealogy Leads",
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
        "Your initial open-archive report is 100% free. Choose Deep Archive (€10) for exact archive fonds & ready inquiry letters, or Full Citizenship Dossier (€20) for a complete legal roadmap.",
      upgradeModalSubtitle:
        "You already unlocked Deep Archive (€10) — upgrade to the Full Citizenship Dossier by paying only the €10 difference.",
      includedLabel: "Already Unlocked",
      upgradeDiffNote: "Pay only the difference from your current plan",
      emailLabel: "Email for deep report delivery (optional)",
      emailPlaceholder: "you@example.com",
      emailHint:
        "Deep Research runs live in the background (1–5 min) and stays permanently saved at your report link.",
      contextSectionTitle: "Add family guesses & historical certificates (optional)",
      notesLabel: "Family legends, guesses & uncertainties",
      notesPlaceholder:
        "e.g. Grandma wasn't sure if he was born in 1928 or 1932; family rumor says deported in 1941; surname might have been spelled with Sch/Sz...",
      filesLabel: (maxFiles) =>
        `Attach historical certificates / photos (up to ${maxFiles} files)`,
      filesButton: "Choose JPG, PNG, WebP or PDF",
      filesHint: (maxFiles) =>
        `Up to ${maxFiles} files, max 4 MB each. AI reads old Soviet/European stamps, handwriting, 5th-line ethnicity & act numbers.`,
      filesLimitError: (maxFiles) =>
        `This package allows up to ${maxFiles} files (switch to €20 for up to 5 files).`,
      filesSizeError: "Each file must be 4 MB or smaller (JPG, PNG, WebP, PDF).",
      filesPrivacyNote:
        "Privacy: upload only historical certificates/extracts (no modern passports/IDs). Raw files are analyzed in memory and never stored permanently.",
      payCta: (eur) => `Start Deep Research — €${eur} (Demo — €0)`,
      upgradeCta: (diffEur) => `Upgrade for +€${diffEur} (Demo — €0)`,
      processing: "Launching Deep Research...",
      cancelButton: "Keep Free Report",
      guarantee:
        "Demo Checkout: no card is billed. Deep Research runs live immediately on your family tree.",
      tiers: {
        basic: {
          name: "Free Live Report",
          tagline: "Public records & 1918–1945 borders",
          eta: "Free • Instant",
          features: [
            "Direct links to OpenList, WikiTree & indexed European records",
            "Extracted nationalities, birthplaces & archive case numbers",
            "1918–1945 historical border matches",
            "AI gap analysis of what to verify next",
          ],
        },
        deep_archive: {
          name: "Deep Archive + Letters",
          tagline: "Perplexity Deep Research + Official Letters + 2 Docs OCR",
          badge: "MOST POPULAR",
          eta: "1–2 min deep pass",
          features: [
            "Upload up to 2 old certificates (JPG/PDF) + write family guesses — AI reads stamps & verifies hypotheses",
            "Deep archival investigation per town & decade + surviving metric-book fonds",
            "Personalized ready-to-send archive request letters in DE / PL / RO / RU",
            "All found leads + pre-filled gated archive portals (Yad Vashem, Pamyat Naroda, Arolsen, JewishGen)",
          ],
        },
        full_dossier: {
          name: "Full Citizenship Dossier",
          tagline: "Perplexity + Gemini Deep Research + 5 Docs Legal Audit",
          badge: "MAXIMUM DEPTH",
          eta: "3–6 min dual deep pass",
          features: [
            "Upload up to 5 certificates/military IDs + notes — full consular readiness & spelling-mismatch audit",
            "Everything in Deep Archive + official letters + gated portals",
            "Dual-engine verification (Google Gemini Deep Research + Perplexity) & legal eligibility blockers",
            "Step-by-step 6–12 month document roadmap + printable PDF dossier",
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
      gapAnalysisBadge: "AI ANALYST NOTE • WHAT'S STILL MISSING",
      gapAnalysisTitle: "Why public records aren't enough yet — and what to dig up next",
      recommendedNextTitle: "Recommended deep-research steps for your tree:",
      lockedDeepLinksTitle: "Pre-Filled Gated Archive Portals (Locked in Free Report)",
      lockedDeepLinksSub:
        "Unlock ready-to-click queries with Cyrillic/Latin variants & Daitch-Mokotoff Soundex for Pamyat Naroda, Yad Vashem, Arolsen Archives, JewishGen, and CompGen 1890 in the €10 Deep Archive package.",
      upsellAfterBasicBadge: "TURN LEADS INTO OFFICIAL DOCUMENTS",
      upsellAfterBasicTitle:
        "Run Deep Research for exact archive fonds, ready letters & a citizenship roadmap",
      upsellAfterBasicSub:
        "Your primary findings above are free to keep. Launch Deep Research to uncover surviving metric-book fonds, official inquiry letters in local languages, and a legal eligibility audit.",
      upsellToDeepBtn: "Deep Archive + Letters (€10)",
      upsellToDossierBtn: "Full Citizenship Dossier (€20)",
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
      userContextTitle: "Analysis of Your Uploaded Certificates & Family Hypotheses",
      documentsReviewedTitle: "Uploaded Historical Documents (AI Vision OCR)",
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
      promisePill: "Бесплатный отчёт • Досье от €10",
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
      unlockedBannerTitle: "Бесплатный живой отчёт готов",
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
      modalBadge: "ГЛУБОКОЕ ИССЛЕДОВАНИЕ • РАЗОВАЯ ОПЛАТА",
      upgradeModalBadge: "АПГРЕЙД ДО ПОЛНОГО ДОСЬЕ • ДОПЛАТА РАЗНИЦЫ",
      modalTitle: "Запустите глубокий поиск архивов и досье на гражданство",
      upgradeModalTitle: "Улучшите отчёт до Полного досье на гражданство",
      modalSubtitle:
        "Первичный живой отчёт уже открыт бесплатно. Выберите «Расширенный архивный» (€10) ради точных фондов и готовых писем, или «Полное досье» (€20) ради правового аудита и плана на 6–12 мес.",
      upgradeModalSubtitle:
        "У вас уже открыт «Расширенный архивный» (€10) — доплатите только разницу €10 за Полное досье.",
      includedLabel: "Уже открыто",
      upgradeDiffNote: "Вы доплачиваете только разницу с текущим тарифом",
      emailLabel: "Email для получения глубокого отчёта (необязательно)",
      emailPlaceholder: "you@example.com",
      emailHint:
        "Глубокий поиск выполняется в фоне (1–5 минут) и навсегда сохраняется по постоянной ссылке вашего отчёта.",
      contextSectionTitle: "Добавьте семейные догадки и фото справок (необязательно)",
      notesLabel: "Ваши догадки, семейные легенды и неточности",
      notesPlaceholder:
        "Напр.: не уверены в годе рождения (1928–1932); бабушка говорила про высылку в 1941 г.; фамилию могли записать через Ш или Щ; село было где-то под Черновцами...",
      filesLabel: (maxFiles) =>
        `Прикрепить фото/PDF справок и свидетельств (до ${maxFiles} файлов)`,
      filesButton: "Выбрать JPG, PNG, WebP или PDF",
      filesHint: (maxFiles) =>
        `До ${maxFiles} файлов (макс. 4 МБ каждый). ИИ расшифрует старые печати ЗАГС, почерк, 5-ю графу «национальность» и номера актов.`,
      filesLimitError: (maxFiles) =>
        `В этом пакете можно прикрепить до ${maxFiles} файлов (в пакете €20 — до 5 файлов).`,
      filesSizeError: "Каждый файл должен быть до 4 МБ (форматы JPG, PNG, WebP, PDF).",
      filesPrivacyNote:
        "Приватность: загружайте только исторические справки/свидетельства (без современных паспортов). Файлы анализируются в памяти и не хранятся на сервере.",
      payCta: (eur) => `Запустить Deep Research — €${eur} (Демо — €0)`,
      upgradeCta: (diffEur) => `Улучшить за +€${diffEur} (Демо — €0)`,
      processing: "Запускаем Deep Research...",
      cancelButton: "Остаться на бесплатном отчёте",
      guarantee:
        "Демо-режим оплаты: реальные списания не производятся, но глубокий поиск запустится по-настоящему.",
      tiers: {
        basic: {
          name: "Бесплатный отчёт",
          tagline: "Открытые архивы и границы 1918–1945",
          eta: "Бесплатно • Сразу",
          features: [
            "Прямые ссылки на OpenList, WikiTree и индексированные архивы",
            "Национальность, места рождения и номера архивных дел",
            "Проверка исторических границ 1918–1945 гг.",
            "ИИ-анализ пробелов: что проверять дальше",
          ],
        },
        deep_archive: {
          name: "Расширенный архивный",
          tagline: "Perplexity Deep Research + Письма + разбор до 2 справок",
          badge: "ПОПУЛЯРНЫЙ",
          eta: "1–2 мин глубокий поиск",
          features: [
            "Прикрепите до 2 фото/PDF справок + опишите семейные догадки — ИИ расшифрует печати и проверит гипотезы",
            "Глубокий поиск архивных фондов по городам/сёлам и судьба метрических книг после WWII",
            "Готовые персональные письма-запросы в нужные архивы на языке страны (DE / PL / RO / RU)",
            "Все найденные записи + 6 готовых запросов в закрытые базы (Память народа, Yad Vashem, Arolsen, JewishGen)",
          ],
        },
        full_dossier: {
          name: "Полное досье на гражданство",
          tagline: "Perplexity + Gemini Deep Research + аудит до 5 справок",
          badge: "МАКСИМУМ",
          eta: "3–6 мин двойной анализ",
          features: [
            "Прикрепите до 5 справок/свидетельств + заметки — юридический аудит документов на пригодность для консульства",
            "Всё из Расширенного тарифа + письма + закрытые базы",
            "Двойное ИИ-расследование (Google Gemini Deep Research + Perplexity) и проверка блокеров",
            "Пошаговая дорожная карта на 6–12 мес. + PDF-версия для печати",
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
      gapAnalysisBadge: "ВЫВОД ИИ-АНАЛИТИКА • ЧЕГО НЕ ХВАТАЕТ ДЛЯ ДОКУМЕНТОВ",
      gapAnalysisTitle: "Почему одних открытых баз недостаточно — и что раскопать дальше",
      recommendedNextTitle: "Что именно стоит проверить в глубоком поиске по вашему дереву:",
      lockedDeepLinksTitle: "Готовые запросы в закрытые архивные базы (откроются в пакете €10)",
      lockedDeepLinksSub:
        "В пакете «Расширенный архивный» (€10) откроются готовые ссылки с транслитерацией и кодом Daitch-Mokotoff для Память народа, Yad Vashem, Arolsen Archives, JewishGen и CompGen 1890.",
      upsellAfterBasicBadge: "СЛЕДУЮЩИЙ ШАГ К ДОКУМЕНТАМ И ГРАЖДАНСТВУ",
      upsellAfterBasicTitle:
        "Запустите глубокий поиск: точные архивные фонды, готовые письма и план подачи",
      upsellAfterBasicSub:
        "Первичный отчёт выше полностью бесплатный. Закажите глубокое исследование, чтобы получить конкретные фонды ЗАГС/метрик, письма на языке архива и правовой аудит шансов на гражданство.",
      upsellToDeepBtn: "Расширенный архивный + Письма (€10)",
      upsellToDossierBtn: "Полное досье на гражданство (€20)",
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
      userContextTitle: "Разбор ваших справок и семейных гипотез",
      documentsReviewedTitle: "Расшифровка приложенных справок (AI Vision)",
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
      promisePill: "Безкоштовний звіт • Досьє від €10",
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
      unlockedBannerTitle: "Безкоштовний живий звіт готовий",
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
      modalBadge: "ГЛИБОКЕ ДОСЛІДЖЕННЯ • РАЗОВА ОПЛАТА",
      upgradeModalBadge: "АПГРЕЙД ДО ПОВНОГО ДОСЬЄ • ДОПЛАТА РІЗНИЦІ",
      modalTitle: "Запустіть глибокий пошук архівів і досьє на громадянство",
      upgradeModalTitle: "Покращіть звіт до Повного досьє на громадянство",
      modalSubtitle:
        "Первинний живий звіт уже відкрито безкоштовно. Оберіть «Розширений архівний» (€10) заради точних фондів і готових листів, або «Повне досьє» (€20) заради правового аудиту й плану на 6–12 міс.",
      upgradeModalSubtitle:
        "У вас уже відкрито «Розширений архівний» (€10) — доплатіть лише різницю €10 за Повне досьє.",
      includedLabel: "Уже відкрито",
      upgradeDiffNote: "Ви доплачуєте лише різницю з поточним тарифом",
      emailLabel: "Email для отримання глибокого звіту (необов'язково)",
      emailPlaceholder: "you@example.com",
      emailHint:
        "Глибокий пошук виконується у фоні (1–5 хвилин) і назавжди зберігається за постійним посиланням вашого звіту.",
      contextSectionTitle: "Додайте сімейні здогадки та фото довідок (необов'язково)",
      notesLabel: "Ваші припущення, сімейні легенди та неточності",
      notesPlaceholder:
        "Напр.: не впевнені у році народження (1928–1932); бабуся казала про висилку в 1941 р.; прізвище могли записати інакше; село було під Чернівцями...",
      filesLabel: (maxFiles) =>
        `Прикріпити фото/PDF довідок і свідоцтв (до ${maxFiles} файлів)`,
      filesButton: "Обрати JPG, PNG, WebP або PDF",
      filesHint: (maxFiles) =>
        `До ${maxFiles} файлів (макс. 4 МБ кожен). ШІ розшифрує старі печатки РАЦС, почерк, графу «національність» і номери актів.`,
      filesLimitError: (maxFiles) =>
        `У цьому пакеті можна прикріпити до ${maxFiles} файлів (у пакеті €20 — до 5 файлів).`,
      filesSizeError: "Кожен файл має бути до 4 МБ (формати JPG, PNG, WebP, PDF).",
      filesPrivacyNote:
        "Приватність: завантажуйте лише історичні довідки/свідоцтва (без сучасних паспортів). Файли аналізуються в пам'яті й не зберігаються на сервері.",
      payCta: (eur) => `Запустити Deep Research — €${eur} (Демо — €0)`,
      upgradeCta: (diffEur) => `Покращити за +€${diffEur} (Демо — €0)`,
      processing: "Запускаємо Deep Research...",
      cancelButton: "Залишитися на безкоштовному звіті",
      guarantee:
        "Демо-режим оплати: реальні списання не проводяться, але глибокий пошук запуститься по-справжньому.",
      tiers: {
        basic: {
          name: "Безкоштовний звіт",
          tagline: "Відкриті архіви та кордони 1918–1945",
          eta: "Безкоштовно • Одразу",
          features: [
            "Прямі посилання на OpenList, WikiTree та індексовані архіви",
            "Національність, місця народження та номери архівних справ",
            "Перевірка історичних кордонів 1918–1945 рр.",
            "ШІ-аналіз прогалин: що перевіряти далі",
          ],
        },
        deep_archive: {
          name: "Розширений архівний",
          tagline: "Perplexity Deep Research + Листи + розбір до 2 довідок",
          badge: "ПОПУЛЯРНИЙ",
          eta: "1–2 хв глибокий пошук",
          features: [
            "Прикріпіть до 2 фото/PDF довідок + опишіть сімейні здогадки — ШІ розшифрує печатки й перевірить гіпотези",
            "Глибокий пошук архівних фондів по містах/селах і доля метричних книг після WWII",
            "Готові персональні листи-запити в потрібні архіви мовою країни (DE / PL / RO / RU)",
            "Усі знайдені записи + 6 готових запитів у закриті бази (Yad Vashem, Arolsen, JewishGen та ін.)",
          ],
        },
        full_dossier: {
          name: "Повне досьє на громадянство",
          tagline: "Perplexity + Gemini Deep Research + аудит до 5 довідок",
          badge: "МАКСИМУМ",
          eta: "3–6 хв подвійний аналіз",
          features: [
            "Прикріпіть до 5 довідок/свідоцтв + нотатки — юридичний аудит документів на придатність для консульства",
            "Усе з Розширеного тарифу + листи + закриті бази",
            "Подвійне ШІ-розслідування (Google Gemini Deep Research + Perplexity) та перевірка блокерів",
            "Покрокова дорожня карта на 6–12 міс. + PDF-версія для друку",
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
      gapAnalysisBadge: "ВИСНОВОК ШІ-АНАЛІТИКА • ЧОГО НЕ ВИСТАЧАЄ ДЛЯ ДОКУМЕНТІВ",
      gapAnalysisTitle: "Чому самих відкритих баз недостатньо — і що з'ясувати далі",
      recommendedNextTitle: "Що саме варто перевірити в глибокому пошуку за вашим деревом:",
      lockedDeepLinksTitle: "Готові запити у закриті архівні бази (відкриються в пакеті €10)",
      lockedDeepLinksSub:
        "У пакеті «Розширений архівний» (€10) відкриються готові посилання з транслітерацією та кодом Daitch-Mokotoff для Yad Vashem, Arolsen Archives, JewishGen та CompGen 1890.",
      upsellAfterBasicBadge: "НАСТУПНИЙ КРОК ДО ДОКУМЕНТІВ ТА ГРОМАДЯНСТВА",
      upsellAfterBasicTitle:
        "Запустіть глибокий пошук: точні архівні фонди, готові листи та план подачі",
      upsellAfterBasicSub:
        "Первинний звіт вище повністю безкоштовний. Замовте глибоке дослідження, щоб отримати конкретні фонди РАЦС/метрик, листи мовою архіву та правовий аудит шансів на громадянство.",
      upsellToDeepBtn: "Розширений архівний + Листи (€10)",
      upsellToDossierBtn: "Повне досьє на громадянство (€20)",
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
      userContextTitle: "Розбір ваших довідок та сімейних гіпотез",
      documentsReviewedTitle: "Розшифровка прикріплених довідок (AI Vision)",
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
