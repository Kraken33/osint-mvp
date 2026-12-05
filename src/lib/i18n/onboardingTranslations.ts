import type {
  GenealogyFocus,
  PersonRelation,
} from "@/lib/tree/treeTypes";
import type { CountryCode, Locale } from "@/lib/types";

export interface CitizenshipBenefitCard {
  id: string;
  title: string;
  description: string;
}

export interface OnboardingTranslations {
  backBtn: string;
  nextBtn: string;
  skipBtn: string;
  welcome: {
    badge: string;
    title: string;
    subtitle: string;
    questionLabel: string;
    citizenshipCard: {
      badge: string;
      title: string;
      description: string;
      bullets: [string, string, string];
      cta: string;
    };
    genealogyCard: {
      badge: string;
      title: string;
      description: string;
      bullets: [string, string, string];
      cta: string;
    };
    trustStrip: [string, string, string];
    sampleResultLabel: string;
    sampleResultText: string;
    faqToggleLabel: string;
  };
  benefitsQuestion: {
    stepLabel: string;
    title: string;
    subtitle: string;
    noBtnTitle: string;
    noBtnSub: string;
    yesBtnTitle: string;
    yesBtnSub: string;
  };
  benefitsShowcase: {
    stepLabel: string;
    title: string;
    subtitle: string;
    cards: [
      CitizenshipBenefitCard,
      CitizenshipBenefitCard,
      CitizenshipBenefitCard,
      CitizenshipBenefitCard,
    ];
    countriesHeading: string;
    countriesSub: string;
    cta: string;
  };
  entryModeChoice: {
    stepLabel: string;
    title: string;
    subtitle: string;
    quickCard: {
      badge: string;
      title: string;
      description: string;
      cta: string;
    };
    wizardCard: {
      badge: string;
      title: string;
      description: string;
      cta: string;
    };
  };
  quickWizard: {
    stepCounter: (step: number, total: number) => string;
    liveCardLabel: string;
    rolePrompt: string;
    roles: Array<{
      id: "maternal_gm" | "maternal_gf" | "paternal_gm" | "paternal_gf" | "great_gm" | "great_gf" | "mother" | "father";
      label: string;
    }>;
    step1Title: string;
    step1Sub: string;
    lastNameLabel: string;
    lastNamePlaceholder: string;
    lastNameHint: string;
    firstNameLabel: string;
    firstNamePlaceholder: string;
    step1Error: string;
    step2Title: string;
    step2Sub: string;
    patronymicLabel: string;
    patronymicPlaceholder: string;
    step2SkipBtn: string;
    step3Title: string;
    step3Sub: string;
    birthPlaceLabel: string;
    birthPlacePlaceholder: string;
    birthYearLabel: string;
    birthYearPlaceholder: string;
    popularCities: [string, string, string, string, string];
    submitBtn: string;
    skipAndSearchBtn: string;
    switchToFullWizard: string;
  };
  citizenshipWizard: {
    badge: string;
    stepSelectTitle: string;
    stepSelectSub: string;
    selectHint: string;
    selectEmptyError: string;
    startFillingBtn: (count: number) => string;
    switchToVisualTree: string;
    stepPersonProgress: (idx: number, total: number) => string;
    cardHintPre1945: string;
    lastNameHintMaiden: string;
    popularCities: [string, string, string, string];
    skipPersonBtn: string;
    nextPersonBtn: string;
    reviewTitle: string;
    reviewSub: string;
    addAnotherBtn: string;
    runSearchBtn: string;
    editPersonBtn: string;
    emptySlotLabel: string;
    slots: Array<{
      nodeId: string;
      relation: PersonRelation;
      label: string;
      hint: string;
    }>;
  };
  genealogySetup: {
    badge: string;
    title: string;
    subtitle: string;
    focusLabel: string;
    focusOptions: Record<GenealogyFocus, string>;
    expandGrandparentsBtn: string;
  };
  freeValue: {
    mapTitle: string;
    mapSubCitizenship: string;
    mapSubGenealogy: string;
    legendAncestor: string;
    legendArchiveLead: string;
    legendBorders: string;
    toggleBordersBtn: string;
    pathwaysTitle: string;
    pathwaysSub: string;
    benefitsTodayLabel: string;
    matchedReasonLabel: string;
    languageHintLabel: string;
    timelineTitle: string;
    timelineSub: string;
    townContextsTitle: string;
    townContextsSub: string;
    surnameCodeTitle: string;
    surnameCodeSub: string;
    copyVariantsBtn: string;
    copiedVariantsBtn: string;
    archiveSpellingsLabel: string;
    closedArchivesPromptTitle: string;
    noOpenLeadsPromptTitle: string;
    closedArchivesPromptSub: string;
    closedArchivesPromptCta: string;
    pathwayUpgradeCta: string;
    freePortalsTitle: string;
    freePortalsSub: string;
    lockedPortalsTitle: string;
    lockedPortalsSub: string;
    lockedPortalsListLabel: string;
    lockedPortalsUnlockBadge: string;
    lockedPortalsCta: string;
    lockedPortalsCtaHint: string;
    openMatchesHeading: (count: string) => string;
    showMoreLeadsBtn: (count: number) => string;
    showMoreRemainingBtn: (remaining: string) => string;
    loadingMoreLeadsBtn: string;
    limitDialogBadge: string;
    limitDialogTitle: (shown: number, total: string) => string;
    limitDialogSub: string;
    limitDialogDatabasesLabel: string;
    limitDialogCta: string;
    limitDialogCtaHint: string;
    limitDialogManualTitle: string;
    limitDialogManualSub: string;
    limitDialogCloseLabel: string;
    limitDialogBackBtn: string;
    rareLeadsClosedLink: string;
    passportHookBadge: string;
    passportHookTitleFound: (countries: string) => string;
    passportHookTitleNone: string;
    passportHookBody: string;
    passportHookLockedLabel: string;
    passportHookCta: string;
    emailSaveToggleBtn: string;
    emailSaveHeading: string;
    emailSaveHint: string;
    emailSavePlaceholder: string;
    emailSaveSubmitBtn: string;
    emailSaveSendingBtn: string;
    emailSaveSuccess: string;
    emailSaveInvalid: string;
    expandQuickTreeTitle: string;
    expandQuickTreeSub: string;
    expandQuickTreeBtn: string;
    genealogyBorderNote: (countries: string) => string;
  };
  feedbackBridge: {
    questionBadge: string;
    questionTitle: string;
    questionSub: string;
    yesBtnTitle: string;
    yesBtnSub: string;
    noBtnTitle: string;
    noBtnSub: string;
    yesStateTitle: string;
    yesStateSub: string;
    yesCopyLinkBtn: string;
    yesCopiedLinkBtn: string;
    yesCheckAnotherBtn: string;
    yesExploreDeepBtn: string;
    yesExploreDeepSub: string;
    docsStepBadge: string;
    docsStepTitle: string;
    docsStepSub: string;
    docsYesTitle: string;
    docsYesSub: string;
    docsNoTitle: string;
    docsNoSub: string;
    backToQuestionBtn: string;
  };
  upgradeScreen: {
    backToReportBtn: string;
    jumpToPlansBtn: string;
    docsSpotlightBadge: string;
    docsSpotlightTitle: string;
    docsSpotlightSub: string;
    docsSpotlightBullets: [string, string, string];
    archivesSpotlightBadge: string;
    archivesSpotlightTitle: string;
    archivesSpotlightSub: string;
    archivesSpotlightBullets: [string, string, string];
    passportsSpotlightBadge: (targetCountry?: string) => string;
    passportsSpotlightTitle: (targetCountry?: string) => string;
    passportsSpotlightSub: (
      targetCountry?: string,
      openCountries?: string
    ) => string;
    passportsSpotlightBullets: (targetCountry?: string) => [string, string, string];
    genealogySpotlightTitle: string;
    genealogySpotlightSub: string;
    previewSectionTitle: string;
    previewSectionSub: string;
    previewTabs: {
      letter: string;
      town: string;
      ocr: string;
      roadmap: string;
    };
    previewSummaries: {
      letter: string;
      town: string;
      ocr: string;
      roadmap: string;
    };
    previewMoreBtn: string;
    previewLessBtn: string;
    previewBothTiersTag: string;
    previewDossierOnlyTag: string;
    compareTitle: string;
    compareFreeHeader: string;
    compareFreeTag: string;
    compareDeepLabel: string;
    compareDossierLabel: string;
    compareRows: Array<{
      label: string;
      free: boolean | string;
      deep: boolean | string;
      dossier: boolean | string;
    }>;
    priceAnchorTitle: string;
    priceAnchorText: string;
    upgradeLaterNote: string;
    recommendedForCitizenshipBadge: string;
    choosePlanTitle: string;
    docsOptionalHint: string;
    checkoutBoxTitle: string;
    guaranteeTitle: string;
    guaranteeBody: string;
    currencyRateHint: (currency: "RUB" | "USD") => string;
    valuePayCta: (
      tier: "deep_archive" | "full_dossier",
      eur: number,
      isGenealogy: boolean,
      currencySuffix?: string
    ) => string;
    genealogyTierNames: {
      deep_archive: { name: string; tagline: string };
      full_dossier: { name: string; tagline: string };
    };
    tierOutcomes: {
      citizenship: {
        deep_archive: string[];
        full_dossier: string[];
      };
      genealogy: {
        deep_archive: string[];
        full_dossier: string[];
      };
    };
  };
}

export const ONBOARDING_TRANSLATIONS: Record<Locale, OnboardingTranslations> = {
  ru: {
    backBtn: "Назад",
    nextBtn: "Далее",
    skipBtn: "Пропустить",
    welcome: {
      badge: "Интерактивный архивный помощник • Бесплатный старт",
      title: "Узнайте историю своих корней и права по предкам",
      subtitle:
        "Выберите цель — приложение подстроит вопросы, поиск по архивам и формат отчёта именно под вашу задачу.",
      questionLabel: "С какой целью вы пришли?",
      citizenshipCard: {
        badge: "Паспорт ЕС / ВНЖ / Репатриация • Бесплатный старт",
        title: "Узнайте за 60 секунд, дают ли корни предков право на паспорт ЕС или ВНЖ",
        description:
          "Введите фамилию или город предка до 1945 г. — проверим исторические границы, открытые архивы и программы Польши, Германии, Румынии, Латвии, Литвы и Израиля.",
        bullets: [
          "Быстрая проверка по 1 предку или пошаговый мастер",
          "Карта исторических границ 1918–1945 гг. и программ ВНЖ",
          "Открытые архивы и понятные следующие шаги",
        ],
        cta: "Проверить право на гражданство",
      },
      genealogyCard: {
        badge: "Родословная и история рода",
        title: "Генеалогия и история семьи",
        description:
          "Соберите семейное дерево, узнайте происхождение фамилий, историю родных городов и найдите упоминания предков.",
        bullets: [
          "Визуальный редактор дерева до 4 поколений",
          "Поиск по генеалогическим базам, ВГД, WikiTree и архивам",
          "Хронология семьи, карта мест и код фамилии",
        ],
        cta: "Исследовать историю семьи",
      },
      trustStrip: [
        "Первичный отчёт 100% бесплатно",
        "Без регистрации и без карты",
        "Живой поиск по открытым архивам",
      ],
      sampleResultLabel: "Пример бесплатного результата за 20 сек:",
      sampleResultText:
        "г. Львов (1932) → Польша (II RP) • карта границ 1918–1945 + 4 архивные записи и варианты фамилии",
      faqToggleLabel: "Как работает поиск и частые вопросы",
    },
    benefitsQuestion: {
      stepLabel: "Гражданство по корням • Шаг 1",
      title: "Знаете ли вы о преимуществах гражданства или ВНЖ по корням?",
      subtitle:
        "Если вы только изучаете тему, за 30 секунд покажем, какие права и страны открывают корни ваших бабушек и дедушек.",
      noBtnTitle: "Нет, расскажите подробнее",
      noBtnSub: "Короткий обзор преимуществ и стран за 30 секунд",
      yesBtnTitle: "Да, знаю — сразу к проверке",
      yesBtnSub: "Проверить конкретного предка или всю родословную",
    },
    benefitsShowcase: {
      stepLabel: "Преимущества гражданства по корням",
      title: "Что даёт второй паспорт или ВНЖ по происхождению",
      subtitle:
        "Достаточно одного предка (бабушки, дедушки или прадеда), родившегося на нужной территории до 1945 года.",
      cards: [
        {
          id: "eu27",
          title: "Жизнь и работа в 27 странах ЕС",
          description:
            "Паспорт любой страны ЕС (Польша, Румыния, Латвия, Литва, Германия) даёт право жить, работать и открывать бизнес по всей Европе.",
        },
        {
          id: "visafree",
          title: "Безвиз в 180–190+ стран мира",
          description:
            "Свободные поездки по Европе, Великобритании, Японии, а для многих паспортов ЕС — упрощённый въезд в США и Канаду.",
        },
        {
          id: "edu",
          title: "Бесплатные вузы и медицина",
          description:
            "Обучение в государственных университетах ЕС бесплатно или на льготных условиях — и право передаётся вашим детям.",
        },
        {
          id: "dual",
          title: "Часто без отказа от паспорта и переезда",
          description:
            "Во многих программах (Румыния ст. 11, Израиль, Карта Поляка) можно сохранить текущее гражданство и начать оформление удалённо.",
        },
      ],
      countriesHeading: "Ключевые страны, которые проверяет Roots Radar:",
      countriesSub:
        "Даже если город предка сегодня в Украине, Беларуси, Молдове или РФ — в 1918–1945 гг. он мог входить в границы ЕС.",
      cta: "Отлично, давайте проверим мои корни",
    },
    entryModeChoice: {
      stepLabel: "Выбор сценария проверки",
      title: "Есть ли у вас уже наводка на конкретного предка?",
      subtitle:
        "Выберите вашу ситуацию — мы подстроим поиск: проверим одного конкретного предка или просканируем всю родословную целиком.",
      quickCard: {
        badge: "Есть конкретная наводка • ~20 сек",
        title: "Проверить конкретного предка",
        description:
          "У вас уже есть наводка на бабушку, дедушку или прадеда — быстро проверим его по фамилии, отчеству, городу и году рождения.",
        cta: "Проверить одного предка",
      },
      wizardCard: {
        badge: "Без точных наводок • Вся семья",
        title: "Собрать дерево и найти подходящих предков",
        description:
          "Точных зацепок пока нет — шаг за шагом соберём вашу родословную и выясним, есть ли в роду предки для гражданства или ВНЖ.",
        cta: "Собрать родословную шаг за шагом",
      },
    },
    quickWizard: {
      stepCounter: (step, total) => `Быстрая проверка • Шаг ${step} из ${total}`,
      liveCardLabel: "Досье предка для поиска",
      rolePrompt: "Кем вам приходится этот предок?",
      roles: [
        { id: "maternal_gm", label: "Бабушка (по маме)" },
        { id: "maternal_gf", label: "Дедушка (по маме)" },
        { id: "paternal_gm", label: "Бабушка (по папе)" },
        { id: "paternal_gf", label: "Дедушка (по папе)" },
        { id: "great_gm", label: "Прабабушка" },
        { id: "great_gf", label: "Прадедушка" },
        { id: "mother", label: "Мама" },
        { id: "father", label: "Папа" },
      ],
      step1Title: "Укажите известные данные о предке",
      step1Sub:
        "Все поля необязательны — заполните только то, что помните (достаточно фамилии, имени или города). Для бабушек и прабабушек лучше указать девичью фамилию.",
      lastNameLabel: "Фамилия (или девичья фамилия)",
      lastNamePlaceholder: "напр. Ковальская, Шнайдер, Мельник",
      lastNameHint: "Кириллицей или латиницей — мы сами подберём архивные варианты",
      firstNameLabel: "Имя (необязательно)",
      firstNamePlaceholder: "напр. Мария, Иван",
      step1Error: "Введите хотя бы фамилию, имя или город рождения предка, чтобы запустить поиск.",
      step2Title: "Знаете ли вы отчество этого предка?",
      step2Sub:
        "Отчество помогает отличить вашего предка от однофамильцев и найти имя его отца (прадеда) в архивах OpenList.",
      patronymicLabel: "Отчество предка",
      patronymicPlaceholder: "напр. Яновна, Карлович, Степанович",
      step2SkipBtn: "Не знаю, пропустить",
      step3Title: "Знаете ли вы город и примерный год рождения?",
      step3Sub:
        "Город и год позволят наложить исторические границы 1918–1945 гг. на карту и показать доступные программы ВНЖ/гражданства.",
      birthPlaceLabel: "Город, село или область рождения",
      birthPlacePlaceholder: "напр. Львов, Черновцы, Энгельс",
      birthYearLabel: "Год (прим.)",
      birthYearPlaceholder: "1932",
      popularCities: ["Львов", "Черновцы", "Энгельс", "Кишинёв", "Гродно"],
      submitBtn: "Запустить бесплатный поиск",
      skipAndSearchBtn: "Не знаю точно — искать по ФИО",
      switchToFullWizard: "Хочу ввести сразу нескольких предков →",
    },
    citizenshipWizard: {
      badge: "Пошаговый мастер родословной",
      stepSelectTitle: "О ком из предков вы знаете хотя бы фамилию или город?",
      stepSelectSub:
        "Отметьте 1 или несколько человек — для гражданства важнее всего бабушки, дедушки и прадеды (рождённые до 1945 г.).",
      selectHint: "Можно выбрать от 1 до 8 предков",
      selectEmptyError: "Выберите хотя бы одного предка, чтобы перейти к заполнению.",
      startFillingBtn: (count) =>
        `Заполнить выбранных (${count} чел.)`,
      switchToVisualTree: "Переключиться на полную схему дерева",
      stepPersonProgress: (idx, total) => `Предок ${idx} из ${total}`,
      cardHintPre1945:
        "Укажите всё, что помните — пустые поля можно оставить незаполненными.",
      lastNameHintMaiden: "Для женщин лучше указать девичью фамилию",
      popularCities: ["Львов", "Черновцы", "Энгельс", "Кишинёв"],
      skipPersonBtn: "Пропустить этого предка",
      nextPersonBtn: "Сохранить и далее",
      reviewTitle: "Проверьте собранных предков перед поиском",
      reviewSub:
        "Мы проверим открытые архивы, нанесём города и находки на карту и подберём возможные программы ВНЖ и гражданства.",
      addAnotherBtn: "+ Добавить ещё предка",
      runSearchBtn: "Запустить бесплатную проверку",
      editPersonBtn: "Изменить",
      emptySlotLabel: "Не заполнено",
      slots: [
        {
          nodeId: "self.m.m",
          relation: "maternal_gm",
          label: "Бабушка (по маме)",
          hint: "Девичья фамилия + город до 1945 г.",
        },
        {
          nodeId: "self.m.f",
          relation: "maternal_gf",
          label: "Дедушка (по маме)",
          hint: "Фамилия, отчество + место рождения",
        },
        {
          nodeId: "self.f.m",
          relation: "paternal_gm",
          label: "Бабушка (по папе)",
          hint: "Девичья фамилия + город до 1945 г.",
        },
        {
          nodeId: "self.f.f",
          relation: "paternal_gf",
          label: "Дедушка (по папе)",
          hint: "Фамилия, отчество + место рождения",
        },
        {
          nodeId: "self.m",
          relation: "mother",
          label: "Мама",
          hint: "Девичья фамилия и место рождения",
        },
        {
          nodeId: "self.f",
          relation: "father",
          label: "Папа",
          hint: "Фамилия и место рождения",
        },
        {
          nodeId: "self.m.m.m",
          relation: "great_gm",
          label: "Прабабушка",
          hint: "Линия до 1920 г. (если знаете)",
        },
        {
          nodeId: "self.m.m.f",
          relation: "great_gf",
          label: "Прадедушка",
          hint: "Линия до 1920 г. (если знаете)",
        },
      ],
    },
    genealogySetup: {
      badge: "Генеалогическое исследование • Визуальное дерево",
      title: "Соберите ваше генеалогическое дерево",
      subtitle:
        "Заполните известные поколения (фамилии, отчества, сёла и годы рождения) — мы проверим открытые генеалогические базы, форумы, архивы и построим историческую картину рода.",
      focusLabel: "Что вам особенно интересно узнать? (необязательно)",
      focusOptions: {
        surname_origin: "Происхождение фамилии",
        town_history: "История родных мест",
        relatives: "Возможные родственники",
        war_archives: "Военные и архивные записи",
      },
      expandGrandparentsBtn: "+ Раскрыть родителей и бабушек/дедушек",
    },
    freeValue: {
      mapTitle: "Карта корней и география архивных находок",
      mapSubCitizenship:
        "На карте отмечены места рождения ваших предков и регионы, где в открытых архивах зафиксированы носители фамилии, поверх исторических границ 1918–1945 гг. Нажмите на маркер, чтобы увидеть детали.",
      mapSubGenealogy:
        "География вашей семьи и точки из открытых архивов, где упоминается ваша фамилия, наложенные на исторические границы эпохи.",
      legendAncestor: "Место предка",
      legendArchiveLead: "Найдено в открытых архивах",
      legendBorders: "Границы 1918–1945 гг.",
      toggleBordersBtn: "Исторические границы",
      pathwaysTitle: "Возможные программы ВНЖ и гражданства по вашим корням",
      pathwaysSub:
        "Если ваш предок родился в указанном регионе (или происходит из областей, где зафиксирована ваша фамилия), вам могут открыться следующие программы и преимущества:",
      benefitsTodayLabel: "Какие преимущества это даёт сегодня:",
      matchedReasonLabel: "Почему совпало:",
      languageHintLabel: "Язык:",
      timelineTitle: "Хронология рода и историческая эпоха",
      timelineSub:
        "Как ваши предки и найденные архивные ветки располагаются на линии времени.",
      townContextsTitle: "Исторический контекст родных городов и сёл",
      townContextsSub:
        "К какому государству и губернии относились места рождения предков в ту эпоху.",
      surnameCodeTitle: "Код фамилии: происхождение и архивные написания",
      surnameCodeSub:
        "В старых метриках и зарубежных базах фамилии записывали по-разному. Используйте эти проверенные варианты при поиске:",
      copyVariantsBtn: "Скопировать варианты",
      copiedVariantsBtn: "Скопировано!",
      archiveSpellingsLabel: "Варианты написания в архивах:",
      closedArchivesPromptTitle:
        "Не нашли нужного человека среди открытых записей?",
      noOpenLeadsPromptTitle:
        "В открытых базах по этой фамилии пока нет прямых записей",
      closedArchivesPromptSub:
        "В открытом интернете оцифровано меньше 10% архивов XX века. Если вашей семьи здесь нет — проверьте 7 закрытых и профильных баз и точные областные фонды метрических книг.",
      closedArchivesPromptCta: "Поискать в закрытых архивах →",
      pathwayUpgradeCta:
        "Получить список нужных справок и готовые письма в архивы по этим странам →",
      freePortalsTitle:
        "Открытые базы для самостоятельного поиска (фамилия уже подставлена)",
      freePortalsSub:
        "Для частых фамилий в открытых базах могут быть сотни однофамильцев — просмотр вручную занимает время:",
      lockedPortalsTitle:
        "Нет времени перебирать однофамильцев или нужного человека там нет?",
      lockedPortalsSub:
        "В пакете «Архивный поиск + Письма» (€5) мы сами найдём точные областные архивы и метрические книги по городам предков, подготовим письма-запросы на языке архива и откроем готовые запросы в 7 закрытых и профильных базах.",
      lockedPortalsListLabel: "Какие базы добавятся в пакете €5:",
      lockedPortalsUnlockBadge: "Пакет €5",
      lockedPortalsCta: "Найти нужные архивы и открыть 7 баз — €5",
      lockedPortalsCtaHint: "Разовая оплата • Без подписок • Готово за 30–60 секунд",
      openMatchesHeading: (countWithUnit) =>
        `Открытые архивы: ${countWithUnit} по вашей фамилии`,
      showMoreLeadsBtn: (count) => `Показать ещё (${count})`,
      showMoreRemainingBtn: (remaining) =>
        `Показать ещё (осталось ${remaining})`,
      loadingMoreLeadsBtn: "Загружаем ещё записи...",
      limitDialogBadge: "Лимит бесплатного просмотра",
      limitDialogTitle: (shown, total) =>
        `Вы просмотрели ${shown} из ${total} записей внутри сайта`,
      limitDialogSub:
        "Чтобы не перебирать сотни однофамильцев вручную, в пакете «Архивный поиск + Письма» (€5) мы автоматически отсеем однофамильцев по вашим датам и городам, найдём точные областные архивы и метрические книги, подготовим письма-запросы и откроем готовые запросы ещё в 7 базах.",
      limitDialogDatabasesLabel: "Дополнительные базы в пакете €5:",
      limitDialogCta: "Автоматический разбор + 7 баз — €5",
      limitDialogCtaHint: "Разовая оплата • Без подписок • Готово за 30–60 секунд",
      limitDialogManualTitle:
        "Или продолжите поиск вручную на сайтах открытых архивов",
      limitDialogManualSub:
        "Ваша фамилия уже подставлена в ссылки — откроются в новой вкладке:",
      limitDialogCloseLabel: "Закрыть окно",
      limitDialogBackBtn: "Вернуться к отчёту",
      rareLeadsClosedLink:
        "Не нашли нужного предка? Проверить 7 закрытых баз и областные архивы (€5) →",
      passportHookBadge: "Предварительная оценка по открытым базам",
      passportHookTitleFound: (countries) =>
        `По открытым источникам предварительно видно направление: ${countries}`,
      passportHookTitleNone:
        "Открытых баз пока недостаточно, чтобы определить все доступные паспорта",
      passportHookBody:
        "В открытом интернете обычно хранится лишь около 10% всех архивных данных. Если вы рассчитывали на другой паспорт или хотите узнать, какие ещё страны может открыть ваша фамилия — проверьте закрытые базы, областные архивы и 5-ю графу.",
      passportHookLockedLabel: "Другие страны для проверки в закрытых базах:",
      passportHookCta: "Проверить по закрытым базам",
      emailSaveToggleBtn: "Отправить на email",
      emailSaveHeading: "Сохраните этот отчёт себе на почту (бесплатно)",
      emailSaveHint:
        "Пришлём постоянную ссылку на карту, найденные источники и варианты написания фамилии.",
      emailSavePlaceholder: "you@example.com",
      emailSaveSubmitBtn: "Прислать ссылку",
      emailSaveSendingBtn: "Отправляем...",
      emailSaveSuccess: "Готово! Ссылка на отчёт отправлена на вашу почту.",
      emailSaveInvalid: "Введите корректный адрес в формате you@example.com.",
      expandQuickTreeTitle: "Вы проверили только 1 предка",
      expandQuickTreeSub:
        "Добавьте остальных бабушек, дедушек или родителей бесплатно — часто право на ВНЖ или яркие архивные следы находятся по второй линии семьи.",
      expandQuickTreeBtn: "Добавить ещё предков бесплатно",
      genealogyBorderNote: (countries) =>
        `Кстати: по историческим границам 1918–1945 гг. у вашей семьи также есть территориальное совпадение со странами: ${countries}.`,
    },
    feedbackBridge: {
      questionBadge: "Оцените результат",
      questionTitle: "Нашли ли вы нужного человека?",
      questionSub:
        "Подскажите, хватило ли вам открытых данных выше или вы хотите провести более глубокий поиск по закрытым архивам и метрическим книгам.",
      yesBtnTitle: "Да, нашли!",
      yesBtnSub: "Эта информация уже помогла",
      noBtnTitle: "Нет, хочу копнуть глубже",
      noBtnSub: "Посмотреть, как найти точные архивные фонды и документы",
      yesStateTitle: "Отлично! Рады, что смогли помочь",
      yesStateSub:
        "Сохраните постоянную ссылку на этот отчёт, чтобы не потерять найденные источники. Вы также можете бесплатно проверить другую ветку семьи или перейти к официальным запросам в архив.",
      yesCopyLinkBtn: "Скопировать ссылку на отчёт",
      yesCopiedLinkBtn: "Ссылка скопирована!",
      yesCheckAnotherBtn: "Проверить другую ветку (бесплатно)",
      yesExploreDeepBtn: "Получить официальные письма в архив и план — от €5",
      yesExploreDeepSub:
        "Запись в интернете — отличный старт, но консульству нужны справки с печатью. Подготовим точные фонды и запросы на языке архива.",
      docsStepBadge: "Ещё один быстрый вопрос",
      docsStepTitle:
        "Есть ли у вас дома старые документы, справки или семейные догадки о предках?",
      docsStepSub:
        "Например: старое советское свидетельство, военный билет, фото, выписка ЗАГС или семейные рассказы о переезде, высылке и примерном регионе.",
      docsYesTitle: "Да, есть документы или догадки",
      docsYesSub: "У меня есть фото/сканы справок или семейные версии",
      docsNoTitle: "Нет, только то, что я ввёл(а)",
      docsNoSub: "Старых документов на руках нет — нужно искать с нуля",
      backToQuestionBtn: "Назад к вопросу",
    },
    upgradeScreen: {
      backToReportBtn: "Вернуться к бесплатному отчёту",
      jumpToPlansBtn: "Перейти к выбору пакета (от €5) ↓",
      docsSpotlightBadge: "ВАШЕ ГЛАВНОЕ ПРЕИМУЩЕСТВО В ПЛАТНОМ ПАКЕТЕ",
      docsSpotlightTitle:
        "Загрузите фото старых справок и семейные догадки — мы расшифруем печати и проверим ваши версии",
      docsSpotlightSub:
        "Раз у вас есть старые документы или семейные зацепки, глубокое исследование даст максимальный эффект: мы разберём почерк, 5-ю графу «национальность», штампы ЗАГС и сопоставим это с закрытыми архивными фондами.",
      docsSpotlightBullets: [
        "Прикрепите до 2 фото/PDF в пакете €5 (или до 5 документов в пакете €15) прямо ниже",
        "Проверим каждую семейную догадку: подтверждается ли она границами и архивами",
        "Новые города и имена из ваших справок автоматически пойдут в поиск архивных фондов и готовые письма",
      ],
      archivesSpotlightBadge: "ГЛУБОКИЙ АРХИВНЫЙ ПОИСК • РАЗОВАЯ ОПЛАТА",
      archivesSpotlightTitle:
        "Даже без старых справок на руках: найдём нужные архивы, метрические книги и напишем письма за вас",
      archivesSpotlightSub:
        "Открытый интернет индексирует меньше 10% архивов XX века. В расширенном исследовании мы выясним судьбу метрических книг именно по городам ваших предков и подготовим официальные запросы на языке архива.",
      archivesSpotlightBullets: [
        "Точные областные и зарубежные архивы, куда перевезли книги после войны",
        "Готовые персональные письма-запросы на польском / немецком / румынском / русском — просто скопировать и отправить",
        "7 закрытых и профильных баз с готовыми запросами (Arolsen, Yad Vashem, JewishGen, CompGen 1890, Яндекс Архив, Память Народа, Familio)",
      ],
      passportsSpotlightBadge: (targetCountry) =>
        targetCountry
          ? `ПРОВЕРКА ПО ЗАКРЫТЫМ БАЗАМ • ${targetCountry.toUpperCase()}`
          : "ПРОВЕРКА ВСЕХ ДОСТУПНЫХ ПАСПОРТОВ • ЗАКРЫТЫЕ БАЗЫ",
      passportsSpotlightTitle: (targetCountry) =>
        targetCountry
          ? `В открытых базах не нашлось прямой зацепки по направлению ${targetCountry} — проверим его в закрытых архивах`
          : "Не ограничивайтесь 10% открытых данных — проверим все страны, которые может открыть ваша семья",
      passportsSpotlightSub: (targetCountry, openCountries) =>
        targetCountry
          ? openCountries
            ? `По открытым источникам первично проявилось направление ${openCountries}, но в открытом доступе лишь около 10% всех архивов. Записи, подтверждающие право на ${targetCountry} (5-я графа, депортации, переселения и послевоенные фонды), почти всегда хранятся в закрытых базах и областных архивах.`
            : `В открытом доступе хранится лишь около 10% всех архивов XX века. Записи, подтверждающие право на ${targetCountry} (5-я графа, депортации, переселения и послевоенные фонды), почти всегда находятся в закрытых базах и областных архивах.`
          : openCountries
            ? `По открытым источникам предварительно видно направление ${openCountries}, но это лишь около 10% архивных данных. Решающие записи по другим странам ЕС и репатриации обычно лежат в 5-й графе справок ЗАГС, закрытых базах и областных фондах.`
            : "В открытом доступе оцифровано лишь около 10% архивов XX века. В глубоком исследовании мы проверим, какие страны ЕС и репатриации может открыть ваша фамилия и семейная ветка по закрытым фондам и метрикам.",
      passportsSpotlightBullets: (targetCountry) => [
        targetCountry
          ? `Прицельно проверим направление ${targetCountry} по закрытым фондам, 5-й графе (если прикрепите справки) и актуальным требованиям 2026 года`
          : "Проверим все возможные направления гражданства и ВНЖ (Германия, Польша, Израиль, Румыния, Латвия, Литва) по закрытым фондам и правилам 2026 года",
        "Установим точные областные и зарубежные архивы с метрическими книгами по городам ваших предков и подготовим готовые письма-запросы на языке архива",
        "Откроем 7 закрытых и профильных баз с предзаполненными запросами (Arolsen, Yad Vashem, JewishGen, CompGen 1890, Яндекс Архив, Память Народа, Familio)",
      ],
      genealogySpotlightTitle:
        "Узнайте в разы больше реальных фактов о своём роде с глубоким AI-исследованием",
      genealogySpotlightSub:
        "Бесплатный скан за 15 секунд проверяет лишь 4 открытые базы. В платном исследовании мы подключаем более мощный многоступенчатый AI с веб-поиском по историческим источникам, 7 закрытым базам и областным архивам по городам ваших предков — а готовую хронику рода оформим в PDF бонусом.",
      previewSectionTitle: "Посмотрите, что именно вы получите внутри",
      previewSectionSub:
        "Каждый блок подстраивается под данные вашего предка — нажмите «Показать пример», чтобы увидеть фрагмент готового отчёта:",
      previewTabs: {
        letter: "✉️ Готовые официальные запросы в архивы",
        town: "🏛️ Поиск по закрытым базам и региональным архивам",
        ocr: "📄 Загрузка и разбор ваших документов и догадок",
        roadmap: "🗺️ Углублённый поиск, аудит законов 2026 и маршрут подачи (PDF)",
      },
      previewSummaries: {
        letter:
          "Составим персональное заявление на официальном языке нужного архива (польском, немецком, румынском или русском) со всеми данными предка, историческим названием города и вариантами фамилии — без поиска переводчиков и юристов.",
        town: "Найдём, в каком областном или зарубежном архиве сегодня хранятся записи о рождении и браке по городам ваших предков (включая перевезённые после войны), и откроем готовые запросы в 7 закрытых и профильных базах (Arolsen, Yad Vashem, JewishGen, CompGen 1890, Яндекс Архив, Память Народа, Familio).",
        ocr: "Вы можете прикрепить фото или PDF старых свидетельств, справок ЗАГС и военных билетов (до 2 файлов в пакете €5 или до 5 — в €15) и описать семейные версии. Расшифруем старые печати, почерк и 5-ю графу, найдём расхождения в фамилии и проверим ваши догадки.",
        roadmap:
          "Проведём расширенный многоступенчатый поиск с перекрёстной сверкой источников, проверим требования законов 2026 года (колено родства, язык, скрытые ограничения) и соберём чёткий порядок шагов до подачи в одном PDF-досье.",
      },
      previewMoreBtn: "Показать пример",
      previewLessBtn: "Скрыть пример",
      previewBothTiersTag: "В обоих пакетах (от €5)",
      previewDossierOnlyTag: "Только в Полном досье (€15)",
      compareTitle: "Понятное сравнение: что у вас уже есть vs €5 vs €15",
      compareFreeHeader: "Бесплатно",
      compareFreeTag: "Уже открыто",
      compareDeepLabel: "Архивный + Письма",
      compareDossierLabel: "Полное досье",
      compareRows: [
        {
          label: "Карта границ, код фамилии и все найденные открытые записи",
          free: true,
          deep: true,
          dossier: true,
        },
        {
          label: "7 закрытых и профильных баз с предзаполненными запросами",
          free: false,
          deep: true,
          dossier: true,
        },
        {
          label: "Поиск точных архивов и судьбы метрических книг по городам предков",
          free: false,
          deep: true,
          dossier: true,
        },
        {
          label: "Готовые письма-запросы в архивы на языке страны (DE/PL/RO/RU)",
          free: false,
          deep: true,
          dossier: true,
        },
        {
          label: "Расшифровка старых фото/PDF справок (OCR) + проверка догадок",
          free: false,
          deep: "До 2 файлов",
          dossier: "До 5 файлов",
        },
        {
          label:
            "Углублённый многоступенчатый поиск, правовой аудит 2026 и маршрут подачи в PDF",
          free: false,
          deep: false,
          dossier: true,
        },
      ],
      priceAnchorTitle: "Почему это экономит недели и сотни евро",
      priceAnchorText:
        "Первичный поиск архивных фондов и составление 1 официального запроса у частного генеалога или юриста по репатриации обычно стоит €150–€350 и занимает 1–2 недели. Здесь вы получаете результат за 60 секунд — разово, без подписок.",
      upgradeLaterNote:
        "Можно начать с €5 и позже доплатить только разницу +€10 до Полного досье — вы ничего не переплачиваете.",
      recommendedForCitizenshipBadge: "ЛУЧШИЙ ВЫБОР ДЛЯ ГРАЖДАНСТВА",
      choosePlanTitle: "1. Выберите глубину исследования",
      docsOptionalHint:
        "Необязательно — можно прикрепить фото справок сейчас для AI-расшифровки (OCR) или запустить поиск без файлов",
      checkoutBoxTitle: "2. Данные для запуска и получения отчёта",
      guaranteeTitle: "Честная 14-дневная гарантия качества",
      guaranteeBody:
        "Если в отчёте не окажется конкретных архивных фондов и персональных писем именно по вашим данным или возникнет технический сбой — напишите на support@rootsradar.cc в течение 14 дней, и мы вернём 100% оплаты.",
      currencyRateHint: (currency) =>
        currency === "RUB"
          ? "оплата в ₽ по курсу Lava.top"
          : "оплата в $ по курсу Lava.top",
      valuePayCta: (tier, eur, isGenealogy, currencySuffix) => {
        const base =
          tier === "full_dossier"
            ? isGenealogy
              ? `Запустить полное AI-исследование рода — €${eur}`
              : `Открыть полное досье и план — €${eur}`
            : isGenealogy
              ? `Запустить глубокий поиск по роду — €${eur}`
              : `Получить архивные фонды и письма — €${eur}`;
        return currencySuffix ? `${base} (${currencySuffix})` : base;
      },
      genealogyTierNames: {
        deep_archive: {
          name: "Глубокий поиск и Архивы",
          tagline: "История городов предков + 7 закрытых баз + архивы и до 2 фото/справок",
        },
        full_dossier: {
          name: "Полное AI-исследование рода",
          tagline: "Многоступенчатый AI-поиск + план до XIX века + до 5 фото + хроника PDF",
        },
      },
      tierOutcomes: {
        citizenship: {
          deep_archive: [
            "Узнаете, в каком именно архиве сегодня хранятся метрические книги по городам предков",
            "Получите готовые письма-запросы на языке архива (PL / DE / RO / RU) — без ошибок и переводов",
            "Откроете 7 закрытых и профильных баз с готовыми запросами и разбор до 2 старых справок",
          ],
          full_dossier: [
            "Всё из пакета «Архивный поиск + Письма» плюс многоступенчатый поиск с перекрёстной сверкой — минимум пробелов и ложных версий",
            "Заранее поймёте, можно ли пройти по вашей ветке в 2026 году (язык, колено родства, скрытые ограничения) — без трат на тупиковые пути",
            "Получите чёткий порядок действий до подачи: что запросить в первую очередь, где нужен апостиль и каких ошибок избегать",
            "Загрузите до 5 семейных документов (свидетельств, справок) — сразу увидите, что примет консульство, а где нужен дубликат или правка фамилии",
            "Готовое PDF-досье — удобно распечатать, сохранить в папку семьи или сразу показать юристу без платной первичной консультации",
          ],
        },
        genealogy: {
          deep_archive: [
            "Подробная история каждого города и села предков именно в годы их жизни: уезд, приходы и события эпохи",
            "Откроете 7 закрытых и профильных баз + узнаете точные архивы, где хранятся метрические книги, и получите готовые письма",
            "AI-расшифровка до 2 старых семейных фото, писем или справок и проверка семейных легенд",
          ],
          full_dossier: [
            "Всё из €5 + самый сильный многоступенчатый AI-поиск с веб-проверкой и перекрёстной сверкой всех веток рода",
            "Глубокий исторический разбор фамилий, миграций и пошаговый план, как пробить дерево на 1–2 поколения до XIX века",
            "Персональные вопросы для интервью со старшими родственниками под ваши города и расшифровка до 5 старых фото/документов",
            "Бонус: вся собранная информация оформлена в аккуратную Хронику рода (PDF) — удобно сохранить и переслать семье",
          ],
        },
      },
    },
  },
  uk: {
    backBtn: "Назад",
    nextBtn: "Далі",
    skipBtn: "Пропустити",
    welcome: {
      badge: "Інтерактивний архівний помічник • Безкоштовний старт",
      title: "Дізнайтесь історію свого коріння та права за предками",
      subtitle:
        "Оберіть мету — застосунок підлаштує запитання, пошук в архівах та формат звіту саме під вашу задачу.",
      questionLabel: "З якою метою ви прийшли?",
      citizenshipCard: {
        badge: "Паспорт ЄС / ПМП / Репатріація • Безкоштовний старт",
        title: "Дізнайтесь за 60 секунд, чи дає коріння предків право на паспорт ЄС або ПМП",
        description:
          "Введіть прізвище чи місто предка до 1945 р. — перевіримо історичні кордони, відкриті архіви й програми Польщі, Німеччини, Румунії, Латвії, Литви та Ізраїлю.",
        bullets: [
          "Швидка перевірка по 1 предку або покроковий майстер",
          "Мапа історичних кордонів 1918–1945 рр. і програм ВНЖ",
          "Відкриті архіви та зрозумілі наступні кроки",
        ],
        cta: "Перевірити право на громадянство",
      },
      genealogyCard: {
        badge: "Родовід та історія роду",
        title: "Генеалогія та історія сім'ї",
        description:
          "Зберіть родинне дерево, дізнайтесь походження прізвищ, історію рідних міст і знайдіть згадки про предків.",
        bullets: [
          "Візуальний редактор дерева до 4 поколінь",
          "Пошук у генеалогічних базах, WikiTree та архівах",
          "Хронологія родини, мапа місць і код прізвища",
        ],
        cta: "Дослідити історію сім'ї",
      },
      trustStrip: [
        "Первинний звіт 100% безкоштовно",
        "Без реєстрації та без картки",
        "Живий пошук у відкритих архівах",
      ],
      sampleResultLabel: "Приклад безкоштовного результату за 20 сек:",
      sampleResultText:
        "м. Львів (1932) → Польща (II RP) • мапа кордонів 1918–1945 + 4 архівні записи й варіанти прізвища",
      faqToggleLabel: "Як працює пошук і часті запитання",
    },
    benefitsQuestion: {
      stepLabel: "Громадянство за корінням • Крок 1",
      title: "Чи знаєте ви про переваги громадянства або ВНЖ за корінням?",
      subtitle:
        "Якщо ви лише вивчаєте тему, за 30 секунд покажемо, які права й країни відкриває коріння ваших бабусь і дідусів.",
      noBtnTitle: "Ні, розкажіть детальніше",
      noBtnSub: "Короткий огляд переваг і країн за 30 секунд",
      yesBtnTitle: "Так, знаю — одразу до перевірки",
      yesBtnSub: "Перевірити конкретного предка або весь родовід",
    },
    benefitsShowcase: {
      stepLabel: "Переваги громадянства за корінням",
      title: "Що дає другий паспорт або ПМП за походженням",
      subtitle:
        "Достатньо одного предка (бабусі, дідуся чи прадіда), народженого на потрібній території до 1945 року.",
      cards: [
        {
          id: "eu27",
          title: "Життя і робота у 27 країнах ЄС",
          description:
            "Паспорт будь-якої країни ЄС (Польща, Румунія, Латвія, Литва, Німеччина) дає право жити, працювати й вести бізнес по всій Європі.",
        },
        {
          id: "visafree",
          title: "Безвіз у 180–190+ країн світу",
          description:
            "Вільні подорожі Європою, Британією, Японією, а для багатьох паспортів ЄС — спрощений в'їзд до США й Канади.",
        },
        {
          id: "edu",
          title: "Безкоштовні виші та медицина",
          description:
            "Навчання в державних університетах ЄС безкоштовно або на пільгових умовах — і право передається дітям.",
        },
        {
          id: "dual",
          title: "Часто без переїзду на старті",
          description:
            "У багатьох програмах (Румунія ст. 11, Ізраїль, Карта Поляка) можна зберегти чинний паспорт і почати оформлення дистанційно.",
        },
      ],
      countriesHeading: "Ключові країни, які перевіряє Roots Radar:",
      countriesSub:
        "Навіть якщо місто предка сьогодні в Україні, Білорусі чи Молдові — у 1918–1945 рр. воно могло входити в межі ЄС.",
      cta: "Чудово, перевірмо моє коріння",
    },
    entryModeChoice: {
      stepLabel: "Вибір сценарію перевірки",
      title: "Чи є у вас уже зачіпка щодо конкретного предка?",
      subtitle:
        "Оберіть вашу ситуацію — перевіримо одного конкретного предка або зберемо повне дерево, щоб знайти підстави для громадянства.",
      quickCard: {
        badge: "Є конкретна зачіпка • ~20 сек",
        title: "Перевірити конкретного предка",
        description:
          "У вас уже є припущення щодо бабусі, дідуся чи прадіда — швидко перевіримо його за прізвищем, по батькові, містом і роком.",
        cta: "Перевірити одного предка",
      },
      wizardCard: {
        badge: "Без точних зачіпок • Уся родина",
        title: "Зібрати дерево та знайти відповідних предків",
        description:
          "Точних зачіпок поки немає — крок за кроком зберемо ваш родовід і з'ясуємо, по кому з предків можна претендувати на громадянство.",
        cta: "Зібрати родовід крок за кроком",
      },
    },
    quickWizard: {
      stepCounter: (step, total) => `Швидка перевірка • Крок ${step} із ${total}`,
      liveCardLabel: "Досьє предка для пошуку",
      rolePrompt: "Ким вам доводиться цей предок?",
      roles: [
        { id: "maternal_gm", label: "Бабуся (по мамі)" },
        { id: "maternal_gf", label: "Дідусь (по мамі)" },
        { id: "paternal_gm", label: "Бабуся (по татові)" },
        { id: "paternal_gf", label: "Дідусь (по татові)" },
        { id: "great_gm", label: "Прабабуся" },
        { id: "great_gf", label: "Прадідусь" },
        { id: "mother", label: "Мама" },
        { id: "father", label: "Тато" },
      ],
      step1Title: "Вкажіть відомі дані про предка",
      step1Sub:
        "Усі поля необов'язкові — заповніть лише те, що пам'ятаєте (достатньо прізвища, імені або міста). Для бабусь і прабабусь краще вказати дівоче прізвище.",
      lastNameLabel: "Прізвище (або дівоче прізвище)",
      lastNamePlaceholder: "напр. Ковальська, Шнайдер, Мельник",
      lastNameHint: "Кирилицею або латиницею — ми самі підберемо архівні варіанти",
      firstNameLabel: "Ім'я (необов'язково)",
      firstNamePlaceholder: "напр. Марія, Іван",
      step1Error: "Введіть хоча б прізвище, ім'я або місто народження предка, щоб запустити пошук.",
      step2Title: "Чи знаєте ви по батькові цього предка?",
      step2Sub:
        "По батькові допомагає відрізнити вашого предка від однофамільців і знайти ім'я його батька в архівах.",
      patronymicLabel: "По батькові предка",
      patronymicPlaceholder: "напр. Янівна, Карлович, Степанович",
      step2SkipBtn: "Не знаю, пропустити",
      step3Title: "Чи знаєте ви місто та приблизний рік народження?",
      step3Sub:
        "Місто й рік дозволять накласти історичні кордони 1918–1945 рр. на мапу й показати доступні програми ВНЖ/громадянства.",
      birthPlaceLabel: "Місто, село або область народження",
      birthPlacePlaceholder: "напр. Львів, Чернівці, Енгельс",
      birthYearLabel: "Рік (прибл.)",
      birthYearPlaceholder: "1932",
      popularCities: ["Львів", "Чернівці", "Енгельс", "Кишинів", "Гродно"],
      submitBtn: "Запустити безкоштовний пошук",
      skipAndSearchBtn: "Не знаю точно — шукати за ПІБ",
      switchToFullWizard: "Хочу ввести одразу кількох предків →",
    },
    citizenshipWizard: {
      badge: "Покроковий майстер родоводу",
      stepSelectTitle: "Про кого з предків ви знаєте хоча б прізвище чи місто?",
      stepSelectSub:
        "Позначте 1 або кількох родичів — для громадянства найважливіші бабусі, дідусі та прадіди (народжені до 1945 р.).",
      selectHint: "Можна обрати від 1 до 8 предків",
      selectEmptyError: "Оберіть хоча б одного предка, щоб перейти далі.",
      startFillingBtn: (count) => `Заповнити обраних (${count} ос.)`,
      switchToVisualTree: "Перемкнутись на повну схему дерева",
      stepPersonProgress: (idx, total) => `Предок ${idx} із ${total}`,
      cardHintPre1945: "Вкажіть усе, що пам'ятаєте — порожні поля можна пропустити.",
      lastNameHintMaiden: "Для жінок краще вказати дівоче прізвище",
      popularCities: ["Львів", "Чернівці", "Енгельс", "Кишинів"],
      skipPersonBtn: "Пропустити цього предка",
      nextPersonBtn: "Зберегти й далі",
      reviewTitle: "Перевірте зібраних предків перед пошуком",
      reviewSub:
        "Ми перевіримо відкриті архіви, нанесемо міста й знахідки на мапу та підберемо можливі програми ВНЖ і громадянства.",
      addAnotherBtn: "+ Додати ще предка",
      runSearchBtn: "Запустити безкоштовну перевірку",
      editPersonBtn: "Змінити",
      emptySlotLabel: "Не заповнено",
      slots: [
        {
          nodeId: "self.m.m",
          relation: "maternal_gm",
          label: "Бабуся (по мамі)",
          hint: "Дівоче прізвище + місто до 1945 р.",
        },
        {
          nodeId: "self.m.f",
          relation: "maternal_gf",
          label: "Дідусь (по мамі)",
          hint: "Прізвище, по батькові + місце народження",
        },
        {
          nodeId: "self.f.m",
          relation: "paternal_gm",
          label: "Бабуся (по татові)",
          hint: "Дівоче прізвище + місто до 1945 р.",
        },
        {
          nodeId: "self.f.f",
          relation: "paternal_gf",
          label: "Дідусь (по татові)",
          hint: "Прізвище, по батькові + місце народження",
        },
        {
          nodeId: "self.m",
          relation: "mother",
          label: "Мама",
          hint: "Дівоче прізвище та місце народження",
        },
        {
          nodeId: "self.f",
          relation: "father",
          label: "Тато",
          hint: "Прізвище та місце народження",
        },
        {
          nodeId: "self.m.m.m",
          relation: "great_gm",
          label: "Прабабуся",
          hint: "Лінія до 1920 р. (якщо знаєте)",
        },
        {
          nodeId: "self.m.m.f",
          relation: "great_gf",
          label: "Прадідусь",
          hint: "Лінія до 1920 р. (якщо знаєте)",
        },
      ],
    },
    genealogySetup: {
      badge: "Генеалогічне дослідження • Візуальне дерево",
      title: "Зберіть ваше генеалогічне дерево",
      subtitle:
        "Заповніть відомі покоління (прізвища, по батькові, села й роки народження) — ми перевіримо відкриті генеалогічні бази, архіви та зберемо історичну картину роду.",
      focusLabel: "Що вам особливо цікаво дізнатись? (необов'язково)",
      focusOptions: {
        surname_origin: "Походження прізвища",
        town_history: "Історія рідних місць",
        relatives: "Можливі родичі",
        war_archives: "Військові та архівні записи",
      },
      expandGrandparentsBtn: "+ Розкрити батьків і бабусь/дідусів",
    },
    freeValue: {
      mapTitle: "Мапа коріння та географія архівних знахідок",
      mapSubCitizenship:
        "На мапі позначено місця народження ваших предків і регіони, де у відкритих архівах зафіксовані носії прізвища, поверх історичних кордонів 1918–1945 рр.",
      mapSubGenealogy:
        "Географія вашої родини та точки з відкритих архівів, де згадується прізвище, накладені на історичні кордони епохи.",
      legendAncestor: "Місце предка",
      legendArchiveLead: "Знайдено в архівах",
      legendBorders: "Кордони 1918–1945 рр.",
      toggleBordersBtn: "Історичні кордони",
      pathwaysTitle: "Можливі програми ВНЖ та громадянства за вашим корінням",
      pathwaysSub:
        "Якщо ваш предок народився у вказаному регіоні (або походить із областей, де зафіксовано ваше прізвище), вам можуть відкритись такі програми:",
      benefitsTodayLabel: "Які переваги це дає сьогодні:",
      matchedReasonLabel: "Чому збіглося:",
      languageHintLabel: "Мова:",
      timelineTitle: "Хронологія роду та історична епоха",
      timelineSub:
        "Як ваші предки та знайдені архівні гілки розташовані на лінії часу.",
      townContextsTitle: "Історичний контекст рідних міст і сіл",
      townContextsSub:
        "До якої держави та регіону належали місця народження предків у ту епоху.",
      surnameCodeTitle: "Код прізвища: походження та архівні написання",
      surnameCodeSub:
        "У старих метриках і закордонних базах прізвища записували по-різному. Використовуйте ці варіанти під час пошуку:",
      copyVariantsBtn: "Скопіювати варіанти",
      copiedVariantsBtn: "Скопійовано!",
      archiveSpellingsLabel: "Варіанти написання в архівах:",
      closedArchivesPromptTitle:
        "Не знайшли потрібну людину серед відкритих записів?",
      noOpenLeadsPromptTitle:
        "У відкритих базах за цим прізвищем поки немає прямих записів",
      closedArchivesPromptSub:
        "У відкритому інтернеті оцифровано менше 10% архівів XX століття. Якщо вашої родини тут немає — перевірте 7 закритих і профільних баз і точні обласні фонди метричних книг.",
      closedArchivesPromptCta: "Пошукати в закритих архівах →",
      pathwayUpgradeCta:
        "Отримати перелік потрібних довідок і готові листи до архівів по цих країнах →",
      freePortalsTitle:
        "Відкриті бази для самостійного пошуку (прізвище вже підставлено)",
      freePortalsSub:
        "Для поширених прізвищ у відкритих базах можуть бути сотні однофамільців — перегляд вручну забирає час:",
      lockedPortalsTitle:
        "Немає часу перебирати однофамільців або потрібної людини там немає?",
      lockedPortalsSub:
        "У пакеті «Архівний пошук + Листи» (€5) ми самі знайдемо точні обласні архіви й метричні книги по містах предків, підготуємо листи-запити мовою архіву та відкриємо готові запити у 7 закритих і профільних базах.",
      lockedPortalsListLabel: "Які бази додадуться у пакеті €5:",
      lockedPortalsUnlockBadge: "Пакет €5",
      lockedPortalsCta: "Знайти потрібні архіви й відкрити 7 баз — €5",
      lockedPortalsCtaHint: "Разова оплата • Без підписок • Готово за 30–60 секунд",
      openMatchesHeading: (countWithUnit) =>
        `Відкриті архіви: ${countWithUnit} за вашим прізвищем`,
      showMoreLeadsBtn: (count) => `Показати ще (${count})`,
      showMoreRemainingBtn: (remaining) =>
        `Показати ще (залишилось ${remaining})`,
      loadingMoreLeadsBtn: "Завантажуємо ще записи...",
      limitDialogBadge: "Ліміт безкоштовного перегляду",
      limitDialogTitle: (shown, total) =>
        `Ви переглянули ${shown} із ${total} записів на сайті`,
      limitDialogSub:
        "Щоб не перебирати сотні однофамільців вручну, у пакеті «Архівний пошук + Листи» (€5) ми автоматично відсіємо однофамільців за вашими датами й містами, знайдемо точні обласні архіви та метричні книги, підготуємо листи-запити й відкриємо готові запити ще у 7 базах.",
      limitDialogDatabasesLabel: "Додаткові бази у пакеті €5:",
      limitDialogCta: "Автоматичний розбір + 7 баз — €5",
      limitDialogCtaHint: "Разова оплата • Без підписок • Готово за 30–60 секунд",
      limitDialogManualTitle:
        "Або продовжіть пошук вручну на сайтах відкритих архівів",
      limitDialogManualSub:
        "Ваше прізвище вже підставлено у посилання — відкриються в новій вкладці:",
      limitDialogCloseLabel: "Закрити вікно",
      limitDialogBackBtn: "Повернутися до звіту",
      rareLeadsClosedLink:
        "Не знайшли потрібного предка? Перевірити 7 закритих баз і обласні архіви (€5) →",
      passportHookBadge: "Попередня оцінка за відкритими базами",
      passportHookTitleFound: (countries) =>
        `За відкритими джерелами попередньо видно напрямок: ${countries}`,
      passportHookTitleNone:
        "Відкритих баз поки недостатньо, щоб визначити всі доступні паспорти",
      passportHookBody:
        "У відкритому інтернеті зазвичай зберігається лише близько 10% усіх архівних даних. Якщо ви розраховували на інший паспорт або хочете дізнатися, які ще країни може відкрити ваше прізвище — перевірте закриті бази, обласні архіви та 5-ту графу.",
      passportHookLockedLabel: "Інші країни для перевірки у закритих базах:",
      passportHookCta: "Перевірити у закритих базах",
      emailSaveToggleBtn: "Надіслати на email",
      emailSaveHeading: "Збережіть цей звіт собі на пошту (безкоштовно)",
      emailSaveHint:
        "Надішлемо постійне посилання на мапу, знайдені джерела та варіанти написання прізвища.",
      emailSavePlaceholder: "you@example.com",
      emailSaveSubmitBtn: "Надіслати посилання",
      emailSaveSendingBtn: "Надсилаємо...",
      emailSaveSuccess: "Готово! Посилання на звіт надіслано на вашу пошту.",
      emailSaveInvalid: "Введіть коректний email у форматі you@example.com.",
      expandQuickTreeTitle: "Ви перевірили лише 1 предка",
      expandQuickTreeSub:
        "Додайте інших бабусь, дідусів або батьків безкоштовно — часто підстави або яскраві архівні сліди знаходяться по іншій лінії родини.",
      expandQuickTreeBtn: "Додати ще предків безкоштовно",
      genealogyBorderNote: (countries) =>
        `До речі: за історичними кордонами 1918–1945 рр. у вашої родини також є територіальний збіг із країнами: ${countries}.`,
    },
    feedbackBridge: {
      questionBadge: "Оцініть результат",
      questionTitle: "Чи знайшли ви потрібну людину?",
      questionSub:
        "Підкажіть, чи вистачило відкритих даних вище, чи ви хочете провести глибший пошук у закритих архівах і метричних книгах.",
      yesBtnTitle: "Так, знайшли!",
      yesBtnSub: "Ця інформація вже допомогла",
      noBtnTitle: "Ні, хочу копнути глибше",
      noBtnSub: "Подивитися, як знайти точні архівні фонди й документи",
      yesStateTitle: "Чудово! Раді, що змогли допомогти",
      yesStateSub:
        "Збережіть постійне посилання на цей звіт. Ви також можете безкоштовно перевірити іншу гілку родини або перейти до офіційних листів-запитів.",
      yesCopyLinkBtn: "Скопіювати посилання на звіт",
      yesCopiedLinkBtn: "Посилання скопійовано!",
      yesCheckAnotherBtn: "Перевірити іншу гілку (безкоштовно)",
      yesExploreDeepBtn: "Отримати офіційні листи до архіву й план — від €5",
      yesExploreDeepSub:
        "Запис в інтернеті — чудовий старт, але консульству потрібні довідки з печаткою. Підготуємо точні фонди й запити мовою архіву.",
      docsStepBadge: "Ще одне швидке запитання",
      docsStepTitle:
        "Чи є у вас вдома старі документи, довідки або сімейні припущення про предків?",
      docsStepSub:
        "Наприклад: старе радянське свідоцтво, військовий квиток, фото, витяг РАЦС або сімейні історії про переїзд чи висилку.",
      docsYesTitle: "Так, є документи або здогадки",
      docsYesSub: "У мене є фото/скани довідок або сімейні версії",
      docsNoTitle: "Ні, лише те, що я ввів(ввела)",
      docsNoSub: "Старих документів на руках немає — шукаємо з нуля",
      backToQuestionBtn: "Назад до запитання",
    },
    upgradeScreen: {
      backToReportBtn: "Повернутись до безкоштовного звіту",
      jumpToPlansBtn: "Перейти до вибору пакета (від €5) ↓",
      docsSpotlightBadge: "ВАША ГОЛОВНА ПЕРЕВАГА У ПЛАТНОМУ ПАКЕТІ",
      docsSpotlightTitle:
        "Завантажте фото старих довідок і сімейні здогадки — ми розшифруємо печатки та перевіримо версії",
      docsSpotlightSub:
        "Оскільки у вас є старі документи чи зачіпки, глибоке дослідження дасть максимум користі: ми розберемо почерк, 5-ту графу, штампи РАЦС і зіставимо їх із закритими фондами.",
      docsSpotlightBullets: [
        "Прикріпіть до 2 фото/PDF у пакеті €5 (або до 5 документів у пакеті €15) просто нижче",
        "Перевіримо кожну сімейну гіпотезу за історичними кордонами й архівами",
        "Нові міста та імена з ваших довідок автоматично потраплять у пошук фондів та готові листи",
      ],
      archivesSpotlightBadge: "ГЛИБОКИЙ АРХІВНИЙ ПОШУК • РАЗОВА ОПЛАТА",
      archivesSpotlightTitle:
        "Навіть без старих довідок на руках: знайдемо потрібні архіви, метричні книги та напишемо листи",
      archivesSpotlightSub:
        "Відкритий інтернет індексує менше 10% архівів XX століття. У розширеному пакеті ми з'ясуємо долю метричних книг по містах ваших предків і підготуємо офіційні листи мовою архіву.",
      archivesSpotlightBullets: [
        "Точні обласні та закордонні архіви, куди перевезли книги після війни",
        "Готові персональні листи-запити польською / німецькою / румунською / українською — просто скопіювати й надіслати",
        "7 закритих і профільних баз із готовими запитами (Arolsen, Yad Vashem, JewishGen, CompGen 1890, Яндекс Архів, Пам'ять Народу, Familio)",
      ],
      passportsSpotlightBadge: (targetCountry) =>
        targetCountry
          ? `ПЕРЕВІРКА У ЗАКРИТИХ БАЗАХ • ${targetCountry.toUpperCase()}`
          : "ПЕРЕВІРКА ВСІХ ДОСТУПНИХ ПАСПОРТІВ • ЗАКРИТІ БАЗИ",
      passportsSpotlightTitle: (targetCountry) =>
        targetCountry
          ? `У відкритих базах не знайшлося прямої зачіпки за напрямком ${targetCountry} — перевіримо його у закритих архівах`
          : "Не обмежуйтесь 10% відкритих даних — перевіримо всі країни, які може відкрити ваша родина",
      passportsSpotlightSub: (targetCountry, openCountries) =>
        targetCountry
          ? openCountries
            ? `За відкритими джерелами первинно проявився напрямок ${openCountries}, але у відкритому доступі лише близько 10% усіх архівів. Записи, що підтверджують право на ${targetCountry} (5-та графа, депортації, переселення та післявоєнні фонди), майже завжди зберігаються в закритих базах і обласних архівах.`
            : `У відкритому доступі зберігається лише близько 10% усіх архівів XX століття. Записи, що підтверджують право на ${targetCountry} (5-та графа, депортації, переселення та післявоєнні фонди), майже завжди містяться в закритих базах і обласних архівах.`
          : openCountries
            ? `За відкритими джерелами попередньо видно напрямок ${openCountries}, але це лише близько 10% архівних даних. Вирішальні записи по інших країнах ЄС і репатріації зазвичай лежать у 5-й графі довідок РАЦС, закритих базах і обласних фондах.`
            : "У відкритому доступі оцифровано лише близько 10% архівів XX століття. У глибокому дослідженні ми перевіримо, які країни ЄС і репатріації може відкрити ваше прізвище за закритими фондами та метриками.",
      passportsSpotlightBullets: (targetCountry) => [
        targetCountry
          ? `Прицільно перевіримо напрямок ${targetCountry} за закритими фондами, 5-ю графою (якщо прикріпите довідки) та актуальними вимогами 2026 року`
          : "Перевіримо всі можливі напрямки громадянства й ВНЖ (Німеччина, Польща, Ізраїль, Румунія, Латвія, Литва) за закритими фондами й правилами 2026 року",
        "Встановимо точні обласні й закордонні архіви з метричними книгами по містах предків і підготуємо готові листи-запити мовою архіву",
        "Відкриємо 7 закритих і профільних баз із підготовленими запитами (Arolsen, Yad Vashem, JewishGen, CompGen 1890, Яндекс Архів, Пам'ять Народу, Familio)",
      ],
      genealogySpotlightTitle:
        "Дізнайтеся в рази більше реальних фактів про свій рід із глибоким AI-дослідженням",
      genealogySpotlightSub:
        "Безкоштовний скан за 15 секунд перевіряє лише 4 відкриті бази. У платному дослідженні ми підключаємо потужніший багатоступеневий AI із веб-пошуком по історичних джерелах, 7 закритих базах і обласних архівах — а готову хроніку роду оформимо в PDF бонусом.",
      previewSectionTitle: "Подивіться, що саме ви отримаєте всередині",
      previewSectionSub:
        "Кожен блок підлаштовується під дані вашого предка — натисніть «Показати приклад», щоб побачити фрагмент готового звіту:",
      previewTabs: {
        letter: "✉️ Готові офіційні запити до архівів",
        town: "🏛️ Пошук у закритих базах і регіональних архівах",
        ocr: "📄 Завантаження й розбір ваших документів та здогадок",
        roadmap: "🗺️ Поглиблений пошук, аудит законів 2026 і маршрут подачі (PDF)",
      },
      previewSummaries: {
        letter:
          "Складемо персональну заяву офіційною мовою потрібного архіву (польською, німецькою, румунською чи українською) з усіма даними предка, історичною назвою міста й варіантами прізвища — без пошуку перекладачів і юристів.",
        town: "З'ясуємо, в якому обласному чи закордонному архіві сьогодні зберігаються записи про народження та шлюб по містах ваших предків (включно з перевезеними після війни), і відкриємо готові запити в 7 закритих і профільних базах (Arolsen, Yad Vashem, JewishGen, CompGen 1890, Яндекс Архів, Пам'ять Народу, Familio).",
        ocr: "Ви можете прикріпити фото або PDF старих свідоцтв, довідок РАЦС і військових квитків (до 2 файлів у пакеті €5 або до 5 — у €15) та описати сімейні версії. Розшифруємо старі печатки, почерк і 5-ту графу, знайдемо розбіжності у прізвищі й перевіримо здогадки.",
        roadmap:
          "Проведемо розширений багатоступеневий пошук із перехресною звіркою джерел, перевіримо вимоги законів 2026 року (коліно, мова, приховані обмеження) та зберемо чіткий порядок кроків до подачі в одному PDF-досьє.",
      },
      previewMoreBtn: "Показати приклад",
      previewLessBtn: "Сховати приклад",
      previewBothTiersTag: "В обох пакетах (від €5)",
      previewDossierOnlyTag: "Лише у Повному досьє (€15)",
      compareTitle: "Зрозуміле порівняння: що вже є vs €5 vs €15",
      compareFreeHeader: "Безкоштовно",
      compareFreeTag: "Вже відкрито",
      compareDeepLabel: "Архівний + Листи",
      compareDossierLabel: "Повне досьє",
      compareRows: [
        {
          label: "Мапа кордонів, код прізвища та всі знайдені відкриті записи",
          free: true,
          deep: true,
          dossier: true,
        },
        {
          label: "7 закритих і профільних баз із підготовленими запитами",
          free: false,
          deep: true,
          dossier: true,
        },
        {
          label: "Пошук точних архівів і долі метричних книг по містах предків",
          free: false,
          deep: true,
          dossier: true,
        },
        {
          label: "Готові листи-запити до архівів мовою країни (DE/PL/RO/RU)",
          free: false,
          deep: true,
          dossier: true,
        },
        {
          label: "Розшифровка старих фото/PDF довідок (OCR) + перевірка здогадок",
          free: false,
          deep: "До 2 файлів",
          dossier: "До 5 файлів",
        },
        {
          label:
            "Поглиблений багатоступеневий пошук, правовий аудит 2026 і маршрут подачі у PDF",
          free: false,
          deep: false,
          dossier: true,
        },
      ],
      priceAnchorTitle: "Чому це економить тижні та сотні євро",
      priceAnchorText:
        "Первинний пошук архівних фондів і складання 1 офіційного запиту у приватного генеалога чи юриста зазвичай коштує €150–€350 і триває 1–2 тижні. Тут ви отримуєте результат за 60 секунд — разово, без підписок.",
      upgradeLaterNote:
        "Можна почати з €5 і пізніше доплатити лише різницю +€10 до Повного досьє — жодної переплати.",
      recommendedForCitizenshipBadge: "НАЙКРАЩИЙ ВИБІР ДЛЯ ГРОМАДЯНСТВА",
      choosePlanTitle: "1. Оберіть глибину дослідження",
      docsOptionalHint:
        "Необов'язково — можна прикріпити фото довідок зараз для AI-розшифровки (OCR) або запустити пошук без файлів",
      checkoutBoxTitle: "2. Дані для запуску та отримання звіту",
      guaranteeTitle: "Чесна 14-денна гарантія якості",
      guaranteeBody:
        "Якщо у звіті не виявиться конкретних архівних фондів і персональних листів саме за вашими даними або станеться технічний збій — напишіть на support@rootsradar.cc протягом 14 днів, і ми повернемо 100% оплати.",
      currencyRateHint: (currency) =>
        currency === "RUB"
          ? "оплата в ₽ за курсом Lava.top"
          : "оплата в $ за курсом Lava.top",
      valuePayCta: (tier, eur, isGenealogy, currencySuffix) => {
        const base =
          tier === "full_dossier"
            ? isGenealogy
              ? `Запустити повне AI-дослідження роду — €${eur}`
              : `Відкрити повне досьє та план — €${eur}`
            : isGenealogy
              ? `Запустити глибокий пошук по роду — €${eur}`
              : `Отримати архівні фонди й листи — €${eur}`;
        return currencySuffix ? `${base} (${currencySuffix})` : base;
      },
      genealogyTierNames: {
        deep_archive: {
          name: "Глибокий пошук і Архіви",
          tagline: "Історія міст предків + 7 закритих баз + архіви та до 2 фото/довідок",
        },
        full_dossier: {
          name: "Повне AI-дослідження роду",
          tagline: "Багатоступеневий AI-пошук + план до XIX ст. + до 5 фото + хроніка PDF",
        },
      },
      tierOutcomes: {
        citizenship: {
          deep_archive: [
            "Дізнаєтесь, у якому саме архіві сьогодні зберігаються метричні книги по містах предків",
            "Отримаєте готові листи-запити мовою архіву (PL / DE / RO / RU) — без помилок і перекладів",
            "Відкриєте 7 закритих і профільних баз із готовими запитами та розбір до 2 старих довідок",
          ],
          full_dossier: [
            "Усе з пакета «Архівний пошук + Листи» плюс багатоступеневий пошук із перехресною звіркою — мінімум прогалин і хибних версій",
            "Заздалегідь зрозумієте, чи реально пройти за вашою гілкою у 2026 році (мова, коліно, приховані обмеження) — без зайвих витрат",
            "Отримаєте чіткий порядок дій до подачі: що замовити найперше, де потрібен апостиль і яких помилок уникати",
            "Завантажите до 5 сімейних документів — одразу побачите, що прийме консульство, а де потрібен дублікат",
            "Готове PDF-досьє — зручно роздрукувати або одразу показати юристу без платної первинної консультації",
          ],
        },
        genealogy: {
          deep_archive: [
            "Детальна історія кожного міста й села предків саме в роки їхнього життя: повіт, парафії та події епохи",
            "Відкриєте 7 закритих і профільних баз + дізнаєтесь точні архіви з метричними книгами й отримаєте готові листи",
            "AI-розшифровка до 2 старих сімейних фото, листів або довідок і перевірка сімейних легенд",
          ],
          full_dossier: [
            "Усе з €5 + найсильніший багатоступеневий AI-пошук із веб-перевіркою та перехресною звіркою гілок роду",
            "Глибокий історичний розбір прізвищ, міграцій і покроковий план, як поглибити дерево до XIX століття",
            "Персональні запитання для інтерв'ю зі старшими родичами та розшифровка до 5 старих фото/документів",
            "Бонус: уся зібрана інформація оформлена в охайну Хроніку роду (PDF) — зручно зберегти й надіслати родині",
          ],
        },
      },
    },
  },
  en: {
    backBtn: "Back",
    nextBtn: "Next",
    skipBtn: "Skip",
    welcome: {
      badge: "Interactive Archive App • Free Start",
      title: "Discover your family roots & ancestry rights",
      subtitle:
        "Choose your goal — the app adapts its questions, live archive search, and report layout specifically to what you need.",
      questionLabel: "What brings you here today?",
      citizenshipCard: {
        badge: "EU Passport / Residency / Repatriation • Free Start",
        title: "Check in 60 seconds if your ancestors' roots qualify you for an EU passport or residency",
        description:
          "Enter a pre-1945 ancestor's surname or town — we check historical borders, live public archives, and programs in Poland, Germany, Romania, Latvia, Lithuania, and Israel.",
        bullets: [
          "Quick 1-ancestor check or step-by-step family wizard",
          "Interactive 1918–1945 border map & eligible programs",
          "Live public archive leads + clear next steps",
        ],
        cta: "Check Citizenship Eligibility",
      },
      genealogyCard: {
        badge: "Family Tree & Heritage",
        title: "Genealogy & Family History",
        description:
          "Build your family tree, uncover surname origins, explore ancestral town history, and find relatives in public archives.",
        bullets: [
          "Visual 4-generation family tree editor",
          "Searches genealogy trees, forums, WikiTree & archives",
          "Family timeline, roots map & archival surname spellings",
        ],
        cta: "Explore Family History",
      },
      trustStrip: [
        "Initial live report 100% free",
        "No sign-up or card required",
        "Public archives & historical borders",
      ],
      sampleResultLabel: "Example free result in 20 sec:",
      sampleResultText:
        "Lviv (1932) → Poland (II RP) • 1918–1945 border map + 4 live archive leads & surname spellings",
      faqToggleLabel: "How it works & frequently asked questions",
    },
    benefitsQuestion: {
      stepLabel: "Citizenship by Roots • Step 1",
      title: "Do you already know the benefits of citizenship or residency by descent?",
      subtitle:
        "If you're just exploring, we'll show you in 30 seconds what rights and countries your grandparents' roots can unlock.",
      noBtnTitle: "No, show me the benefits",
      noBtnSub: "30-second overview of rights & eligible countries",
      yesBtnTitle: "Yes, I know — start checking",
      yesBtnSub: "Check a specific ancestor or build your full family tree",
    },
    benefitsShowcase: {
      stepLabel: "Benefits of Citizenship by Roots",
      title: "What a second passport or residency by descent unlocks",
      subtitle:
        "Just one grandparent or great-grandparent born within pre-1945 borders can open a legal pathway.",
      cards: [
        {
          id: "eu27",
          title: "Live & work across 27 EU countries",
          description:
            "An EU passport (Poland, Romania, Latvia, Lithuania, Germany) lets you live, work, and build a business anywhere in the European Union.",
        },
        {
          id: "visafree",
          title: "Visa-free travel to 180–190+ countries",
          description:
            "Effortless global mobility across Europe, the UK, Japan, and streamlined entry to the US & Canada.",
        },
        {
          id: "edu",
          title: "Free or low-cost European universities",
          description:
            "Access public EU universities tuition-free or at citizen rates — and pass those rights down to your children.",
        },
        {
          id: "dual",
          title: "Often keeps dual citizenship",
          description:
            "Many tracks (Romania Art. 11, Israel Law of Return, Karta Polaka) let you keep your current passport and begin remotely.",
        },
      ],
      countriesHeading: "Key countries Roots Radar screens:",
      countriesSub:
        "Even if an ancestor's town is in Ukraine, Belarus, Moldova, or Russia today, it may have been inside EU borders in 1918–1945.",
      cta: "Great — let's check my roots",
    },
    entryModeChoice: {
      stepLabel: "Choose Your Starting Point",
      title: "Do you already have a lead on a specific ancestor?",
      subtitle:
        "Pick whichever fits your situation — check one specific ancestor you suspect, or build your full tree to discover any eligible line.",
      quickCard: {
        badge: "Specific Lead • ~20 sec",
        title: "Check one specific ancestor",
        description:
          "You already have a lead on a grandparent or great-grandparent — we'll quickly verify them by name, patronymic, town, and year.",
        cta: "Check This Ancestor",
      },
      wizardCard: {
        badge: "No Specific Lead Yet • Full Family",
        title: "Build my tree to find eligible ancestors",
        description:
          "Not sure which branch might qualify — we'll build your family tree step by step to see if any ancestor opens a citizenship or residency path.",
        cta: "Build Family Tree Step by Step",
      },
    },
    quickWizard: {
      stepCounter: (step, total) => `Quick Check • Step ${step} of ${total}`,
      liveCardLabel: "Ancestor profile so far",
      rolePrompt: "Who is this ancestor to you?",
      roles: [
        { id: "maternal_gm", label: "Maternal Grandmother" },
        { id: "maternal_gf", label: "Maternal Grandfather" },
        { id: "paternal_gm", label: "Paternal Grandmother" },
        { id: "paternal_gf", label: "Paternal Grandfather" },
        { id: "great_gm", label: "Great-Grandmother" },
        { id: "great_gf", label: "Great-Grandfather" },
        { id: "mother", label: "Mother" },
        { id: "father", label: "Father" },
      ],
      step1Title: "Enter what you know about your ancestor",
      step1Sub:
        "Every field is optional — fill in only what you remember (a surname, first name, or birthplace is enough). For grandmothers, maiden surnames produce the strongest matches.",
      lastNameLabel: "Last name (or maiden name)",
      lastNamePlaceholder: "e.g. Kowalska, Schneider, Melnik",
      lastNameHint: "Latin or Cyrillic — we automatically generate archive spelling variants",
      firstNameLabel: "First name (optional)",
      firstNamePlaceholder: "e.g. Maria, Ivan",
      step1Error: "Please enter at least a surname, first name, or birthplace to start the search.",
      step2Title: "Do you know their patronymic / middle name?",
      step2Sub:
        "A patronymic helps separate your ancestor from people with the same surname and reveals their father's name in Eastern European archives.",
      patronymicLabel: "Patronymic / middle name",
      patronymicPlaceholder: "e.g. Janovna, Karlovich, Stepanovich",
      step2SkipBtn: "I don't know, skip",
      step3Title: "Do you know their birthplace & approximate birth year?",
      step3Sub:
        "Birthplace and year let us plot 1918–1945 historical borders on the map and identify matching citizenship or residency programs.",
      birthPlaceLabel: "Birth town, village, or region",
      birthPlacePlaceholder: "e.g. Lviv, Chernivtsi, Engels",
      birthYearLabel: "Year (est.)",
      birthYearPlaceholder: "1932",
      popularCities: ["Lviv", "Chernivtsi", "Engels", "Chișinău", "Grodno"],
      submitBtn: "Run Free Live Search",
      skipAndSearchBtn: "Not sure — search by name only",
      switchToFullWizard: "Want to enter multiple ancestors instead? →",
    },
    citizenshipWizard: {
      badge: "Step-by-Step Family Wizard",
      stepSelectTitle: "Which ancestors do you know at least a surname or town for?",
      stepSelectSub:
        "Tap 1 or more relatives — grandparents and great-grandparents born before 1945 are the most valuable for citizenship checks.",
      selectHint: "Select 1 to 8 ancestors",
      selectEmptyError: "Select at least one ancestor to continue.",
      startFillingBtn: (count) => `Fill Selected (${count})`,
      switchToVisualTree: "Switch to full visual tree",
      stepPersonProgress: (idx, total) => `Ancestor ${idx} of ${total}`,
      cardHintPre1945: "Fill in whatever you remember — blank fields are completely fine.",
      lastNameHintMaiden: "Maiden surname works best for women",
      popularCities: ["Lviv", "Chernivtsi", "Engels", "Chișinău"],
      skipPersonBtn: "Skip this ancestor",
      nextPersonBtn: "Save & Continue",
      reviewTitle: "Review your entered ancestors",
      reviewSub:
        "We'll scan live archives, plot ancestral towns & archive hits on the map, and check matching residency/citizenship programs.",
      addAnotherBtn: "+ Add another ancestor",
      runSearchBtn: "Run Free Eligibility Scan",
      editPersonBtn: "Edit",
      emptySlotLabel: "Empty",
      slots: [
        {
          nodeId: "self.m.m",
          relation: "maternal_gm",
          label: "Maternal Grandmother",
          hint: "Maiden surname + pre-1945 town",
        },
        {
          nodeId: "self.m.f",
          relation: "maternal_gf",
          label: "Maternal Grandfather",
          hint: "Surname, patronymic + birthplace",
        },
        {
          nodeId: "self.f.m",
          relation: "paternal_gm",
          label: "Paternal Grandmother",
          hint: "Maiden surname + pre-1945 town",
        },
        {
          nodeId: "self.f.f",
          relation: "paternal_gf",
          label: "Paternal Grandfather",
          hint: "Surname, patronymic + birthplace",
        },
        {
          nodeId: "self.m",
          relation: "mother",
          label: "Mother",
          hint: "Maiden surname & birthplace",
        },
        {
          nodeId: "self.f",
          relation: "father",
          label: "Father",
          hint: "Surname & birthplace",
        },
        {
          nodeId: "self.m.m.m",
          relation: "great_gm",
          label: "Great-Grandmother",
          hint: "Pre-1920 lineage (if known)",
        },
        {
          nodeId: "self.m.m.f",
          relation: "great_gf",
          label: "Great-Grandfather",
          hint: "Pre-1920 lineage (if known)",
        },
      ],
    },
    genealogySetup: {
      badge: "Genealogy Research • Visual Family Tree",
      title: "Build your genealogical family tree",
      subtitle:
        "Enter the generations you know (surnames, patronymics, towns, and years) — we search public genealogy records, forums, archives, and map your family's history.",
      focusLabel: "What are you most excited to discover? (optional)",
      focusOptions: {
        surname_origin: "Surname origin & meaning",
        town_history: "Ancestral town history",
        relatives: "Possible relatives",
        war_archives: "WWII & historical archives",
      },
      expandGrandparentsBtn: "+ Expand Parents & Grandparents",
    },
    freeValue: {
      mapTitle: "Roots Map & Archival Surname Geography",
      mapSubCitizenship:
        "Your ancestors' birthplaces and regions where public archives record your surname, overlaid on 1918–1945 historical borders. Tap any pin for details.",
      mapSubGenealogy:
        "Your family's geography and archival locations where your surname appears, overlaid on historical borders.",
      legendAncestor: "Your ancestor",
      legendArchiveLead: "Found in public archives",
      legendBorders: "1918–1945 borders",
      toggleBordersBtn: "Historical borders",
      pathwaysTitle: "Potential Residency & Citizenship Programs for Your Roots",
      pathwaysSub:
        "If your ancestor was born in these regions (or originated from areas where your surname clusters), you may qualify for these programs and benefits today:",
      benefitsTodayLabel: "Benefits it unlocks today:",
      matchedReasonLabel: "Why it matched:",
      languageHintLabel: "Language:",
      timelineTitle: "Family Timeline & Historical Era",
      timelineSub:
        "How your entered ancestors and archival records line up across history.",
      townContextsTitle: "Historical Context of Ancestral Towns",
      townContextsSub:
        "Which historical state and province governed your ancestors' birthplaces in that era.",
      surnameCodeTitle: "Surname Code: Origin & Archive Spellings",
      surnameCodeSub:
        "Old vital books and foreign registries spelled surnames differently. Use these verified spellings when searching archives:",
      copyVariantsBtn: "Copy spellings",
      copiedVariantsBtn: "Copied!",
      archiveSpellingsLabel: "Archival spelling variants:",
      closedArchivesPromptTitle:
        "Didn’t find your ancestor in the open records?",
      noOpenLeadsPromptTitle:
        "No direct matches found in public open archives yet",
      closedArchivesPromptSub:
        "Less than 10% of 20th-century archives are indexed publicly online. If your family isn’t listed here, check 7 gated archive databases and regional metric-book fonds.",
      closedArchivesPromptCta: "Search gated archives →",
      pathwayUpgradeCta:
        "Get required document list & ready-to-send archive letters for these countries →",
      freePortalsTitle:
        "Open databases for manual search (your surname is pre-filled)",
      freePortalsSub:
        "Common surnames can return hundreds of unrelated matches across public registries:",
      lockedPortalsTitle:
        "Short on time to sift through matches, or didn’t find your ancestor?",
      lockedPortalsSub:
        "With Deep Archive + Letters (€5), we locate the exact regional archives and surviving metric books for your ancestors’ towns, draft ready-to-send inquiry letters, and unlock pre-filled queries across 7 gated and specialized databases.",
      lockedPortalsListLabel: "Databases added in the €5 package:",
      lockedPortalsUnlockBadge: "€5 Pack",
      lockedPortalsCta: "Find exact archives & unlock 7 databases — €5",
      lockedPortalsCtaHint: "One-time payment • No subscription • Ready in 30–60 seconds",
      openMatchesHeading: (countWithUnit) =>
        `Public archives: ${countWithUnit} for your surname`,
      showMoreLeadsBtn: (count) => `Show more (${count})`,
      showMoreRemainingBtn: (remaining) =>
        `Show more (${remaining} remaining)`,
      loadingMoreLeadsBtn: "Loading more records...",
      limitDialogBadge: "Free browsing limit reached",
      limitDialogTitle: (shown, total) =>
        `You’ve viewed ${shown} of ${total} records inside the app`,
      limitDialogSub:
        "Skip sifting through hundreds of unrelated namesakes: Deep Archive + Letters (€5) automatically filters matches by your ancestors’ years and towns, locates exact regional metric books, drafts archive letters, and unlocks pre-filled queries across 7 more databases.",
      limitDialogDatabasesLabel: "Additional databases unlocked in €5:",
      limitDialogCta: "Run automatic review + 7 databases — €5",
      limitDialogCtaHint: "One-time payment • No subscription • Ready in 30–60 seconds",
      limitDialogManualTitle:
        "Or continue searching manually on the open archive sites",
      limitDialogManualSub:
        "Your surname is pre-filled in each link (opens in a new tab):",
      limitDialogCloseLabel: "Close dialog",
      limitDialogBackBtn: "Back to report",
      rareLeadsClosedLink:
        "Didn’t find your ancestor? Search 7 gated databases & regional archives (€5) →",
      passportHookBadge: "Preliminary check from open records",
      passportHookTitleFound: (countries) =>
        `Initial open-archive signal points to: ${countries}`,
      passportHookTitleNone:
        "Open archives alone don’t show all citizenship pathways yet",
      passportHookBody:
        "Publicly indexed sources usually hold only about 10% of archival records. If you were hoping for a different passport or want to see which other countries your surname and family lines can unlock, run a check across gated archives, regional fonds, and ethnicity records.",
      passportHookLockedLabel: "Other countries to verify in gated archives:",
      passportHookCta: "Check gated archives",
      emailSaveToggleBtn: "Email report",
      emailSaveHeading: "Email this free report to yourself",
      emailSaveHint:
        "We'll send your permanent report link, map, and archival surname spellings.",
      emailSavePlaceholder: "you@example.com",
      emailSaveSubmitBtn: "Send link",
      emailSaveSendingBtn: "Sending...",
      emailSaveSuccess: "Sent! Check your inbox for your saved report link.",
      emailSaveInvalid: "Enter a valid email address in the format you@example.com.",
      expandQuickTreeTitle: "You only checked 1 ancestor",
      expandQuickTreeSub:
        "Add more grandparents or parents for free — citizenship eligibility or strong archival leads often show up on the other side of the family.",
      expandQuickTreeBtn: "Add More Ancestors Free",
      genealogyBorderNote: (countries) =>
        `By the way: based on 1918–1945 borders, your tree also overlaps historically with ${countries}.`,
    },
    feedbackBridge: {
      questionBadge: "Quick Check-In",
      questionTitle: "Did you find the person you were looking for?",
      questionSub:
        "Let us know if the open-archive findings above gave you what you needed, or if you'd like to dig deeper into offline archives and metric books.",
      yesBtnTitle: "Yes, I found them!",
      yesBtnSub: "This already helped me",
      noBtnTitle: "No, I want to dig deeper",
      noBtnSub: "See how to uncover exact archive fonds & official records",
      yesStateTitle: "Awesome! Glad this helped",
      yesStateSub:
        "Save your permanent report link so you never lose these sources. You can also check another branch of your family for free or generate official archive request letters.",
      yesCopyLinkBtn: "Copy report link",
      yesCopiedLinkBtn: "Link copied!",
      yesCheckAnotherBtn: "Check another branch (free)",
      yesExploreDeepBtn: "Get official archive request letters & plan — from €5",
      yesExploreDeepSub:
        "An online match is a great start, but consulates require stamped official extracts. We locate exact archive fonds and draft letters in the archive's language.",
      docsStepBadge: "One quick question",
      docsStepTitle:
        "Do you have any old certificates, photos, or family guesses about your ancestors?",
      docsStepSub:
        "For example: an old birth certificate, military ID, family photo, ZAGS extract, or family stories about migration, deportation, or an approximate region.",
      docsYesTitle: "Yes, I have documents or guesses",
      docsYesSub: "I have certificate photos/scans or family theories",
      docsNoTitle: "No, only what I entered",
      docsNoSub: "No old documents on hand — searching from scratch",
      backToQuestionBtn: "Back to question",
    },
    upgradeScreen: {
      backToReportBtn: "Back to free report",
      jumpToPlansBtn: "Jump to packages (from €5) ↓",
      docsSpotlightBadge: "YOUR BIGGEST ADVANTAGE IN DEEP RESEARCH",
      docsSpotlightTitle:
        "Upload your old certificates & family guesses — we decode stamps and check your theories",
      docsSpotlightSub:
        "Because you have old documents or family clues, Deep Research delivers maximum value: we transcribe faded handwriting, ethnicity lines, and archive stamps, then cross-check them against regional archives.",
      docsSpotlightBullets: [
        "Attach up to 2 JPG/PNG/PDF files in €5 (or up to 5 files in €15) directly below",
        "We evaluate every family hypothesis against historical borders and archives",
        "Newly discovered towns and spellings are automatically queried & inserted into your archive letters",
      ],
      archivesSpotlightBadge: "DEEP ARCHIVE RESEARCH • ONE-TIME PAYMENT",
      archivesSpotlightTitle:
        "Even with zero documents on hand: we locate surviving metric books & write archive letters for you",
      archivesSpotlightSub:
        "Open web search indexes less than 10% of 20th-century archives. In Deep Research, we trace where metric books for your ancestors' towns are stored today and write ready-to-send inquiries in the archive's official language.",
      archivesSpotlightBullets: [
        "Exact regional & foreign archives holding post-WWII vital and parish books",
        "Personalized ready-to-send inquiry letters in Polish / German / Romanian / Russian",
        "7 pre-filled gated archive portals (Arolsen, Yad Vashem, JewishGen, CompGen 1890, Yandex Archive, Pamyat Naroda, Familio)",
      ],
      passportsSpotlightBadge: (targetCountry) =>
        targetCountry
          ? `GATED ARCHIVE CHECK • ${targetCountry.toUpperCase()}`
          : "FULL CITIZENSHIP CHECK • GATED ARCHIVES",
      passportsSpotlightTitle: (targetCountry) =>
        targetCountry
          ? `No direct ${targetCountry} match appeared in open records — let’s check gated archives`
          : "Don’t stop at 10% open data — check every citizenship pathway your family may unlock",
      passportsSpotlightSub: (targetCountry, openCountries) =>
        targetCountry
          ? openCountries
            ? `Initial open sources pointed to ${openCountries}, but public indexes cover only about 10% of 20th-century archives. Evidence qualifying you for ${targetCountry} (ethnicity lines, deportations, resettlement files, and regional vital books) is usually stored in gated and offline archives.`
            : `Public indexes cover only about 10% of 20th-century archives. Evidence qualifying you for ${targetCountry} (ethnicity lines, deportations, resettlement files, and regional vital books) is usually stored in gated and offline archives.`
          : openCountries
            ? `Open records initially pointed to ${openCountries}, but that is only about 10% of archival evidence. Decisive records for other EU and repatriation countries usually sit in civil ethnicity entries, gated portals, and regional fonds.`
            : "Publicly indexed sources cover only about 10% of 20th-century archives. In Deep Research, we check which EU and repatriation pathways your surname and ancestors can unlock across gated databases and regional fonds.",
      passportsSpotlightBullets: (targetCountry) => [
        targetCountry
          ? `Specifically verify ${targetCountry} eligibility across gated archive fonds, uploaded certificates (ethnicity line), and 2026 rules`
          : "Verify all major citizenship & residency pathways (Germany, Poland, Israel, Romania, Latvia, Lithuania) against gated fonds and 2026 rules",
        "Pinpoint the exact regional & foreign archives holding surviving metric books for your ancestors’ towns and draft ready-to-send letters",
        "Unlock pre-filled queries across 7 gated and specialized portals (Arolsen, Yad Vashem, JewishGen, CompGen 1890, Yandex Archive, Pamyat Naroda, Familio)",
      ],
      genealogySpotlightTitle:
        "Uncover far more real facts about your family lineage with Deep AI Research",
      genealogySpotlightSub:
        "The free 15-second scan only queries 4 open databases. Paid research activates our stronger multi-stage AI with live web verification across historical sources, 7 gated archives, and regional metric-book fonds — plus packages your findings into a printable PDF chronicle as a bonus.",
      previewSectionTitle: "See exactly what you receive inside",
      previewSectionSub:
        "Each section is tailored to your ancestor’s details — click “See example” to inspect a live sample from the report:",
      previewTabs: {
        letter: "✉️ Ready-to-Use Official Archive Requests",
        town: "🏛️ Gated Databases & Regional Archive Lookup",
        ocr: "📄 Upload & Review of Your Documents & Family Notes",
        roadmap: "🗺️ Multi-Stage Search, 2026 Law Audit & PDF Roadmap",
      },
      previewSummaries: {
        letter:
          "We draft a personalized formal request in the archive’s official language (Polish, German, Romanian, or Russian) with your ancestor’s details, historical town name, and archival surname spellings — no translator or lawyer needed.",
        town: "We find which regional or foreign archive holds birth and marriage registries for your ancestors’ towns today (including post-WWII transfers) and unlock pre-filled queries across 7 gated and specialized databases (Arolsen, Yad Vashem, JewishGen, CompGen 1890, Yandex Archive, Pamyat Naroda, Familio).",
        ocr: "You can attach photos or PDFs of old birth certificates, ZAGS extracts, and military IDs (up to 2 files in €5 or up to 5 in €15) along with family notes. We read faded stamps, handwriting, and ethnicity entries, spot surname discrepancies, and verify your theories.",
        roadmap:
          "We run an expanded multi-stage cross-checked search, audit 2026 citizenship eligibility rules (generation limits, language requirements, hidden blockers), and deliver a clear step-by-step filing roadmap in one PDF dossier.",
      },
      previewMoreBtn: "See example",
      previewLessBtn: "Hide example",
      previewBothTiersTag: "In both packs (from €5)",
      previewDossierOnlyTag: "Full Dossier only (€15)",
      compareTitle: "Clear comparison: Free (yours now) vs €5 vs €15",
      compareFreeHeader: "Free",
      compareFreeTag: "Already unlocked",
      compareDeepLabel: "Deep Archive",
      compareDossierLabel: "Full Dossier",
      compareRows: [
        {
          label: "Interactive border map, surname code & all open archive leads",
          free: true,
          deep: true,
          dossier: true,
        },
        {
          label: "All 7 gated & specialized archive portals with pre-filled queries",
          free: false,
          deep: true,
          dossier: true,
        },
        {
          label: "Deep town investigation & surviving metric-book archive locations",
          free: false,
          deep: true,
          dossier: true,
        },
        {
          label: "Ready-to-send archive inquiry letters (DE / PL / RO / RU)",
          free: false,
          deep: true,
          dossier: true,
        },
        {
          label: "AI Vision OCR for old certificates + family hypothesis check",
          free: false,
          deep: "Up to 2 files",
          dossier: "Up to 5 files",
        },
        {
          label:
            "Multi-stage cross-checked search, 2026 legal audit & printable PDF roadmap",
          free: false,
          deep: false,
          dossier: true,
        },
      ],
      priceAnchorTitle: "Why this saves weeks and hundreds of euros",
      priceAnchorText:
        "Hiring a private genealogist or citizenship lawyer for initial archive research and 1 formal foreign-language request typically costs €150–€350 and takes 1–2 weeks. Here you get it in 60 seconds — one-time payment, no subscriptions.",
      upgradeLaterNote:
        "You can start with €5 and upgrade to Full Dossier later by paying only the +€10 difference — never paying twice.",
      recommendedForCitizenshipBadge: "BEST FOR CITIZENSHIP",
      choosePlanTitle: "1. Choose your research depth",
      docsOptionalHint:
        "Optional — attach certificate photos now for AI OCR analysis, or run Deep Research from your tree alone",
      checkoutBoxTitle: "2. Delivery & payment details",
      guaranteeTitle: "Honest 14-day quality guarantee",
      guaranteeBody:
        "If your deep report does not include concrete regional archive fonds and personalized archive letters for your data, or fails technically, email support@rootsradar.cc within 14 days for a full 100% refund.",
      currencyRateHint: (currency) =>
        currency === "RUB"
          ? "charged in ₽ at Lava.top rate"
          : "charged in $ at Lava.top rate",
      valuePayCta: (tier, eur, isGenealogy, currencySuffix) => {
        const base =
          tier === "full_dossier"
            ? isGenealogy
              ? `Run Full AI Family Research — €${eur}`
              : `Unlock Full Dossier & Roadmap — €${eur}`
            : isGenealogy
              ? `Run Deep Lineage & Archive Search — €${eur}`
              : `Get Archive Fonds & Letters — €${eur}`;
        return currencySuffix ? `${base} (${currencySuffix})` : base;
      },
      genealogyTierNames: {
        deep_archive: {
          name: "Deep Lineage & Archives",
          tagline: "Ancestral town/era history + 7 gated databases + archives & up to 2 photos/docs",
        },
        full_dossier: {
          name: "Full AI Family Research",
          tagline: "Multi-stage AI deep search + 19th-century roadmap + up to 5 photos + PDF chronicle",
        },
      },
      tierOutcomes: {
        citizenship: {
          deep_archive: [
            "Pinpoint the exact archive holding surviving metric books for your ancestors' towns today",
            "Send ready-to-copy inquiry letters in the archive's official language (PL / DE / RO / RU)",
            "Unlock 7 gated & specialized archive portals with pre-filled queries & review of up to 2 old certificates",
          ],
          full_dossier: [
            "Everything in Deep Archive + expanded multi-stage cross-checked search — fewer blind spots and dead ends",
            "Know upfront whether your branch qualifies under 2026 rules (language, generation limits, hidden blockers) before spending time or money",
            "Get a clear step-by-step order of actions to filing: what to request first, where apostilles go & pitfalls that cause rejections",
            "Upload up to 5 family documents (certificates, extracts) — see immediately which consulates accept and which need duplicates or spelling fixes",
            "Download a structured PDF dossier — ready to print, keep in your family folder, or hand straight to a lawyer without paying for an intro consult",
          ],
        },
        genealogy: {
          deep_archive: [
            "Rich historical reconstruction of every ancestral town during the exact years your family lived there (district, parishes & events)",
            "Unlock 7 gated & specialized databases + pinpoint surviving metric-book archives with ready-to-send inquiry letters",
            "AI Vision decoding for up to 2 old family photos, letters, or certificates plus verification of family stories",
          ],
          full_dossier: [
            "Everything in €5 + our strongest multi-stage AI Deep Research with cross-source verification across all family branches",
            "Deep surname & migration analysis plus a concrete step-by-step plan to extend your tree into the 19th century",
            "Tailored interview questions for older relatives based on your towns & eras + AI decoding for up to 5 old photos/docs",
            "Bonus: all findings compiled into a clean printable PDF family chronicle to keep and share with relatives",
          ],
        },
      },
    },
  },
};

export const BENEFIT_SHOWCASE_COUNTRIES: Array<{
  code: CountryCode;
  badge: Record<Locale, string>;
  shortDesc: Record<Locale, string>;
}> = [
  {
    code: "PL",
    badge: {
      ru: "Карта Поляка / Паспорт ЕС",
      uk: "Карта Поляка / Паспорт ЄС",
      en: "Karta Polaka / EU Passport",
    },
    shortDesc: {
      ru: "Польские корни или предки из границ Польши 1920–1939 гг. (Львов, Брест, Гродно, Тернополь и др.).",
      uk: "Польське коріння або предки з меж Польщі 1920–1939 рр. (Львів, Брест, Гродно, Тернопіль тощо).",
      en: "Polish roots or ancestors from 1920–1939 Polish borders (Lviv, Brest, Grodno, Ternopil, etc.).",
    },
  },
  {
    code: "DE",
    badge: {
      ru: "Паспорт Германии / ПМЖ",
      uk: "Паспорт Німеччини / ПМП",
      en: "German EU Passport",
    },
    shortDesc: {
      ru: "Немецкие корни (поволжские/черноморские немцы) или реституция по линии предков.",
      uk: "Німецьке коріння (поволзькі/чорноморські німці) або реституція по лінії предків.",
      en: "Ethnic German heritage (Volga/Black Sea Germans) or restitution by descent.",
    },
  },
  {
    code: "RO",
    badge: {
      ru: "Паспорт ЕС (ст. 11)",
      uk: "Паспорт ЄС (ст. 11)",
      en: "EU Passport (Art. 11)",
    },
    shortDesc: {
      ru: "Предки из Бессарабии и Буковины 1918–1940 гг. (Кишинёв, Черновцы, Измаил, Бельцы).",
      uk: "Предки з Бессарабії та Буковини 1918–1940 рр. (Кишинів, Чернівці, Ізмаїл, Бєльці).",
      en: "Ancestors from 1918–1940 Greater Romania (Chișinău, Chernivtsi, Izmail, Bălți).",
    },
  },
  {
    code: "LV",
    badge: {
      ru: "Гражданство ЕС",
      uk: "Громадянство ЄС",
      en: "EU Citizenship",
    },
    shortDesc: {
      ru: "Граждане Латвии до июня 1940 г. и их потомки (включая линии депортированных).",
      uk: "Громадяни Латвії до червня 1940 р. та їхні нащадки.",
      en: "Pre-June 1940 Latvian citizens and their descendants.",
    },
  },
  {
    code: "LT",
    badge: {
      ru: "Двойное гражданство ЕС",
      uk: "Подвійне громадянство ЄС",
      en: "Dual EU Citizenship",
    },
    shortDesc: {
      ru: "Потомки граждан Литвы до 1940 г., покинувших страну до 1990 г.",
      uk: "Нащадки громадян Литви до 1940 р., які виїхали до 1990 р.",
      en: "Descendants of pre-1940 Lithuanian citizens who departed before 1990.",
    },
  },
  {
    code: "IL",
    badge: {
      ru: "Паспорт Израиля",
      uk: "Паспорт Ізраїлю",
      en: "Israeli Passport",
    },
    shortDesc: {
      ru: "Достаточно одного дедушки или бабушки еврейского происхождения (Закон о возвращении).",
      uk: "Достатньо одного дідуся чи бабусі єврейського походження (Закон про повернення).",
      en: "At least one Jewish grandparent qualifies under the Law of Return.",
    },
  },
];
