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
    moreLeadsNotice: (remaining: number) => string;
    freePortalsTitle: string;
    freePortalsSub: string;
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
    docsSpotlightBadge: string;
    docsSpotlightTitle: string;
    docsSpotlightSub: string;
    docsSpotlightBullets: [string, string, string];
    archivesSpotlightBadge: string;
    archivesSpotlightTitle: string;
    archivesSpotlightSub: string;
    archivesSpotlightBullets: [string, string, string];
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
    compareTitle: string;
    compareFreeHeader: string;
    compareFreeTag: string;
    compareRows: Array<{
      label: string;
      free: boolean | string;
      deep: boolean | string;
      dossier: boolean | string;
    }>;
    choosePlanTitle: string;
    checkoutBoxTitle: string;
    genealogyTierNames: {
      deep_archive: { name: string; tagline: string };
      full_dossier: { name: string; tagline: string };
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
        badge: "Паспорт ЕС / ВНЖ / Репатриация",
        title: "Гражданство и ВНЖ по корням",
        description:
          "Проверим, дают ли ваши предки право на гражданство Польши, Германии, Румынии, Латвии, Литвы или Израиля.",
        bullets: [
          "Быстрая проверка по 1 предку или пошаговый мастер",
          "Карта исторических границ 1918–1945 гг. и программ ВНЖ",
          "Реальные открытые архивы + понятные шаги",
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
      faqToggleLabel: "Как работает поиск и частые вопросы",
    },
    benefitsQuestion: {
      stepLabel: "Гражданство по корням • Шаг 1",
      title: "Знаете ли вы о преимуществах гражданства или ВНЖ по корням?",
      subtitle:
        "Если вы только изучаете тему, за 30 секунд покажем, какие реальные права и страны открывают корни ваших бабушек и дедушек.",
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
      step1Title: "Введите фамилию и имя предка",
      step1Sub:
        "Если проверяете бабушку или прабабушку — лучше указать её девичью фамилию.",
      lastNameLabel: "Фамилия (или девичья фамилия)",
      lastNamePlaceholder: "напр. Ковальская, Шнайдер, Мельник",
      lastNameHint: "Кириллицей или латиницей — мы сами подберём архивные варианты",
      firstNameLabel: "Имя (необязательно)",
      firstNamePlaceholder: "напр. Мария, Иван",
      step1Error: "Введите хотя бы фамилию или имя предка, чтобы продолжить.",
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
      moreLeadsNotice: (remaining) =>
        `В открытых индексах найдено ещё ${remaining} записей — они автоматически войдут в расширенное исследование, если вы решите копнуть глубже.`,
      freePortalsTitle: "Полезные открытые базы (уже подставлена ваша фамилия)",
      freePortalsSub:
        "Вы можете прямо сейчас бесплатно открыть эти архивы с уже заполненным запросом по вашей фамилии:",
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
      yesExploreDeepBtn: "Нужны письма в архив и пошаговый план →",
      docsStepBadge: "Ещё один быстрый вопрос",
      docsStepTitle:
        "Есть ли у вас дома старые документы, справки или семейные догадки о предках?",
      docsStepSub:
        "Например: старое советское свидетельство, военный билет, фото, выписка ЗАГС или семейные рассказы о переезде, высылке и примерном регионе.",
      docsYesTitle: "Да, есть документы или догадки",
      docsYesSub: "У меня есть фото/сканы справок или семейные версии",
      docsNoTitle: "Нет, только то, что я ввёл(а)",
      docsNoSub: "Старых бумаг на руках нет — нужно искать с нуля",
      backToQuestionBtn: "Назад к вопросу",
    },
    upgradeScreen: {
      backToReportBtn: "Вернуться к бесплатному отчёту",
      docsSpotlightBadge: "ВАШЕ ГЛАВНОЕ ПРЕИМУЩЕСТВО В ПЛАТНОМ ПАКЕТЕ",
      docsSpotlightTitle:
        "Загрузите фото старых справок и семейные догадки — ИИ расшифрует печати и проверит ваши версии",
      docsSpotlightSub:
        "Раз у вас есть старые бумаги или семейные зацепки, глубокое исследование даст максимальный эффект: наш AI Vision прочитает почерк, 5-ю графу «национальность», штампы ЗАГС и сопоставит это с закрытыми архивными фондами.",
      docsSpotlightBullets: [
        "Прикрепите до 2 фото/PDF в пакете €5 (или до 5 документов в пакете €15) прямо ниже",
        "ИИ проверит каждую семейную догадку: подтверждается ли она границами и архивами",
        "Новые города и имена из ваших справок автоматически пойдут в поиск архивных фондов и готовые письма",
      ],
      archivesSpotlightBadge: "ГЛУБОКИЙ АРХИВНЫЙ ПОИСК • РАЗОВАЯ ОПЛАТА",
      archivesSpotlightTitle:
        "Даже без старых справок на руках: найдём нужные архивы, метрические книги и напишем письма за вас",
      archivesSpotlightSub:
        "Открытый интернет индексирует меньше 10% архивов XX века. В расширенном исследовании ИИ-агент выяснит судьбу метрических книг именно по городам ваших предков и подготовит официальные запросы на языке архива.",
      archivesSpotlightBullets: [
        "Точные областные и зарубежные архивы, куда перевезли книги после войны",
        "Готовые персональные письма-запросы на польском / немецком / румынском / русском — просто скопировать и отправить",
        "Все скрытые находки + 6 закрытых баз (Yad Vashem, Arolsen, JewishGen, CompGen, Память Народа)",
      ],
      genealogySpotlightTitle:
        "Расширьте дерево на 1–2 поколения глубже: точные архивные фонды, письма и хроника рода",
      genealogySpotlightSub:
        "Открытые сайты показывают лишь часть записей. В глубоком пакете мы найдём, где сегодня лежат метрические и актовые книги по городам ваших предков, составим письма в архивы и соберём план восстановления родословной.",
      previewSectionTitle: "Посмотрите, что именно вы получите внутри",
      previewSectionSub:
        "Ниже — наглядные примеры блоков отчёта, подстроенные под данные вашего предка:",
      previewTabs: {
        letter: "✉️ Готовое письмо в архив",
        town: "🏛️ Архивы и метрики города",
        ocr: "📄 Разбор справок и догадок",
        roadmap: "🗺️ План 6–12 мес. (€15)",
      },
      compareTitle: "Понятное сравнение: что у вас уже есть vs €5 vs €15",
      compareFreeHeader: "Бесплатно",
      compareFreeTag: "Уже открыто",
      compareRows: [
        {
          label: "Карта границ, код фамилии и топ-5 открытых находок",
          free: true,
          deep: true,
          dossier: true,
        },
        {
          label: "Все оставшиеся найденные записи + все 6 закрытых архивных баз",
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
          label: "Полный аудит законов 2026 / план восстановления рода + PDF-досье",
          free: false,
          deep: false,
          dossier: true,
        },
      ],
      choosePlanTitle: "1. Выберите глубину исследования",
      checkoutBoxTitle: "2. Данные для запуска и получения отчёта",
      genealogyTierNames: {
        deep_archive: {
          name: "Архивный поиск + Письма",
          tagline: "Точные архивные фонды + письма в ЗАГС/архивы + до 2 справок",
        },
        full_dossier: {
          name: "Полное генеалогическое досье",
          tagline: "Хроника рода + план поиска до XIX века в PDF + до 5 справок",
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
        badge: "Паспорт ЄС / ПМП / Репатріація",
        title: "Громадянство та ВНЖ за корінням",
        description:
          "Перевіримо, чи дають ваші предки право на громадянство Польщі, Німеччини, Румунії, Латвії, Литви чи Ізраїлю.",
        bullets: [
          "Швидка перевірка по 1 предку або покроковий майстер",
          "Мапа історичних кордонів 1918–1945 рр. і програм ВНЖ",
          "Реальні відкриті архіви + зрозумілі кроки",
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
      faqToggleLabel: "Як працює пошук і часті запитання",
    },
    benefitsQuestion: {
      stepLabel: "Громадянство за корінням • Крок 1",
      title: "Чи знаєте ви про переваги громадянства або ВНЖ за корінням?",
      subtitle:
        "Якщо ви лише вивчаєте тему, за 30 секунд покажемо, які реальні права й країни відкриває коріння ваших бабусь і дідусів.",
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
      step1Title: "Введіть прізвище та ім'я предка",
      step1Sub:
        "Якщо перевіряєте бабусю або прабабусю — краще вказати її дівоче прізвище.",
      lastNameLabel: "Прізвище (або дівоче прізвище)",
      lastNamePlaceholder: "напр. Ковальська, Шнайдер, Мельник",
      lastNameHint: "Кирилицею або латиницею — ми самі підберемо архівні варіанти",
      firstNameLabel: "Ім'я (необов'язково)",
      firstNamePlaceholder: "напр. Марія, Іван",
      step1Error: "Введіть хоча б прізвище або ім'я предка, щоб продовжити.",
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
      moreLeadsNotice: (remaining) =>
        `У відкритих індексах знайдено ще ${remaining} записів — вони автоматично увійдуть до розширеного дослідження, якщо ви захочете копнути глибше.`,
      freePortalsTitle: "Корисні відкриті бази (прізвище вже підставлено)",
      freePortalsSub:
        "Ви можете вже зараз безкоштовно відкрити ці архіви з підготовленим запитом:",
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
      yesExploreDeepBtn: "Потрібні листи в архів і покроковий план →",
      docsStepBadge: "Ще одне швидке запитання",
      docsStepTitle:
        "Чи є у вас вдома старі документи, довідки або сімейні припущення про предків?",
      docsStepSub:
        "Наприклад: старе радянське свідоцтво, військовий квиток, фото, витяг РАЦС або сімейні історії про переїзд чи висилку.",
      docsYesTitle: "Так, є документи або здогадки",
      docsYesSub: "У мене є фото/скани довідок або сімейні версії",
      docsNoTitle: "Ні, лише те, що я ввів(ввела)",
      docsNoSub: "Старих паперів на руках немає — шукаємо з нуля",
      backToQuestionBtn: "Назад до запитання",
    },
    upgradeScreen: {
      backToReportBtn: "Повернутись до безкоштовного звіту",
      docsSpotlightBadge: "ВАША ГОЛОВНА ПЕРЕВАГА У ПЛАТНОМУ ПАКЕТІ",
      docsSpotlightTitle:
        "Завантажте фото старих довідок і сімейні здогадки — ШІ розшифрує печатки та перевірить версії",
      docsSpotlightSub:
        "Оскільки у вас є старі документи чи зачіпки, глибоке дослідження дасть максимум користі: AI Vision прочитає почерк, 5-ту графу, штампи РАЦС і зіставить із закритими фондами.",
      docsSpotlightBullets: [
        "Прикріпіть до 2 фото/PDF у пакеті €5 (або до 5 документів у пакеті €15) просто нижче",
        "ШІ перевірить кожну сімейну гіпотезу за історичними кордонами й архівами",
        "Нові міста та імена з ваших довідок автоматично потраплять у пошук фондів та готові листи",
      ],
      archivesSpotlightBadge: "ГЛИБОКИЙ АРХІВНИЙ ПОШУК • РАЗОВА ОПЛАТА",
      archivesSpotlightTitle:
        "Навіть без старих довідок на руках: знайдемо потрібні архіви, метричні книги та напишемо листи",
      archivesSpotlightSub:
        "Відкритий інтернет індексує менше 10% архівів XX століття. У розширеному пакеті ШІ-агент з'ясує долю метричних книг по містах ваших предків і підготує офіційні листи мовою архіву.",
      archivesSpotlightBullets: [
        "Точні обласні та закордонні архіви, куди перевезли книги після війни",
        "Готові персональні листи-запити польською / німецькою / румунською / українською — просто скопіювати й надіслати",
        "Усі приховані знахідки + 6 закритих баз (Yad Vashem, Arolsen, JewishGen, CompGen тощо)",
      ],
      genealogySpotlightTitle:
        "Розширте дерево на 1–2 покоління глибше: точні архівні фонди, листи та хроніка роду",
      genealogySpotlightSub:
        "Відкриті сайти показують лише частину записів. У глибокому пакеті ми знайдемо, де сьогодні зберігаються метричні книги по містах предків, складемо листи до архівів і план відновлення родоводу.",
      previewSectionTitle: "Подивіться, що саме ви отримаєте всередині",
      previewSectionSub:
        "Нижче — наочні приклади блоків звіту, підлаштовані під дані вашого предка:",
      previewTabs: {
        letter: "✉️ Готовий лист до архіву",
        town: "🏛️ Архіви та метрики міста",
        ocr: "📄 Розбір довідок і гіпотез",
        roadmap: "🗺️ План 6–12 міс. (€15)",
      },
      compareTitle: "Зрозуміле порівняння: що вже є vs €5 vs €15",
      compareFreeHeader: "Безкоштовно",
      compareFreeTag: "Вже відкрито",
      compareRows: [
        {
          label: "Мапа кордонів, код прізвища та топ-5 відкритих знахідок",
          free: true,
          deep: true,
          dossier: true,
        },
        {
          label: "Усі решта знайдених записів + усі 6 закритих архівних баз",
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
          label: "Повний аудит законів 2026 / план відновлення роду + PDF-досьє",
          free: false,
          deep: false,
          dossier: true,
        },
      ],
      choosePlanTitle: "1. Оберіть глибину дослідження",
      checkoutBoxTitle: "2. Дані для запуску та отримання звіту",
      genealogyTierNames: {
        deep_archive: {
          name: "Архівний пошук + Листи",
          tagline: "Точні архівні фонди + листи до РАЦС/архівів + до 2 довідок",
        },
        full_dossier: {
          name: "Повне генеалогічне досьє",
          tagline: "Хроніка роду + план пошуку до XIX ст. у PDF + до 5 довідок",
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
        badge: "EU Passport / Residency / Repatriation",
        title: "Citizenship & Residency by Roots",
        description:
          "Check if your ancestors qualify you for Poland, Germany, Romania, Latvia, Lithuania, or Israel citizenship or residency.",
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
        "Real public archives & historical borders",
      ],
      faqToggleLabel: "How it works & frequently asked questions",
    },
    benefitsQuestion: {
      stepLabel: "Citizenship by Roots • Step 1",
      title: "Do you already know the benefits of citizenship or residency by descent?",
      subtitle:
        "If you're just exploring, we'll show you in 30 seconds what real rights and countries your grandparents' roots can unlock.",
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
      step1Title: "Enter your ancestor's surname & first name",
      step1Sub:
        "For grandmothers or great-grandmothers, maiden surnames produce the strongest archival matches.",
      lastNameLabel: "Last name (or maiden name)",
      lastNamePlaceholder: "e.g. Kowalska, Schneider, Melnik",
      lastNameHint: "Latin or Cyrillic — we automatically generate archive spelling variants",
      firstNameLabel: "First name (optional)",
      firstNamePlaceholder: "e.g. Maria, Ivan",
      step1Error: "Please enter at least a surname or first name to continue.",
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
      moreLeadsNotice: (remaining) =>
        `${remaining} more indexed archive records were found — they automatically unlock if you decide to dig deeper below.`,
      freePortalsTitle: "Free Direct Archive Searches (Pre-Filled)",
      freePortalsSub:
        "Open these public registries right now with your surname pre-filled:",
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
      yesExploreDeepBtn: "Need archive letters & a step-by-step plan →",
      docsStepBadge: "One quick question",
      docsStepTitle:
        "Do you have any old certificates, photos, or family guesses about your ancestors?",
      docsStepSub:
        "For example: an old birth certificate, military ID, family photo, ZAGS extract, or family stories about migration, deportation, or an approximate region.",
      docsYesTitle: "Yes, I have documents or guesses",
      docsYesSub: "I have certificate photos/scans or family theories",
      docsNoTitle: "No, only what I entered",
      docsNoSub: "No old papers on hand — searching from scratch",
      backToQuestionBtn: "Back to question",
    },
    upgradeScreen: {
      backToReportBtn: "Back to free report",
      docsSpotlightBadge: "YOUR BIGGEST ADVANTAGE IN DEEP RESEARCH",
      docsSpotlightTitle:
        "Upload your old certificates & family guesses — AI reads stamps and verifies your theories",
      docsSpotlightSub:
        "Because you have old documents or family clues, Deep Research delivers maximum value: AI Vision transcribes old handwriting, ethnicity lines, and archive stamps, then cross-checks them against regional archives.",
      docsSpotlightBullets: [
        "Attach up to 2 JPG/PNG/PDF files in €5 (or up to 5 files in €15) directly below",
        "AI evaluates every family hypothesis against historical borders and archives",
        "Newly discovered towns and spellings are automatically queried & inserted into your archive letters",
      ],
      archivesSpotlightBadge: "DEEP ARCHIVE RESEARCH • ONE-TIME PAYMENT",
      archivesSpotlightTitle:
        "Even with zero papers on hand: we locate surviving metric books & write archive letters for you",
      archivesSpotlightSub:
        "Open web search indexes less than 10% of 20th-century archives. Our deep AI researcher traces where metric books for your ancestors' towns are stored today and writes ready-to-send inquiries in the archive's official language.",
      archivesSpotlightBullets: [
        "Exact regional & foreign archives holding post-WWII vital and parish books",
        "Personalized ready-to-send inquiry letters in Polish / German / Romanian / Russian",
        "All remaining leads + 6 pre-filled gated portals (Yad Vashem, Arolsen, JewishGen, CompGen, Pamyat Naroda)",
      ],
      genealogySpotlightTitle:
        "Extend your family tree 1–2 generations deeper: exact archive fonds, letters & family chronicle",
      genealogySpotlightSub:
        "Open websites only show a fraction of vital records. Deep Research pinpoints which archives hold metric books for your ancestors' towns, drafts archive letters, and builds a step-by-step genealogy plan.",
      previewSectionTitle: "See exactly what you receive inside",
      previewSectionSub:
        "Live previews personalized with your ancestor's name and region:",
      previewTabs: {
        letter: "✉️ Ready Archive Letter",
        town: "🏛️ Town Archives & Metric Books",
        ocr: "📄 Certificate OCR & Hypotheses",
        roadmap: "🗺️ 6–12 Mo Roadmap (€15)",
      },
      compareTitle: "Clear comparison: Free (yours now) vs €5 vs €15",
      compareFreeHeader: "Free",
      compareFreeTag: "Already unlocked",
      compareRows: [
        {
          label: "Interactive border map, surname code & top 5 open leads",
          free: true,
          deep: true,
          dossier: true,
        },
        {
          label: "All remaining archive leads + all 6 gated archive portals",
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
          label: "Full 2026 legal audit / genealogy roadmap + printable PDF dossier",
          free: false,
          deep: false,
          dossier: true,
        },
      ],
      choosePlanTitle: "1. Choose your research depth",
      checkoutBoxTitle: "2. Delivery & payment details",
      genealogyTierNames: {
        deep_archive: {
          name: "Deep Archive + Letters",
          tagline: "Exact archive fonds + ZAGS/parish letters + up to 2 docs OCR",
        },
        full_dossier: {
          name: "Full Genealogy Dossier",
          tagline: "Family chronicle + 19th-century search plan PDF + up to 5 docs",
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
