import type { CountryCode, Locale } from "@/lib/types";

export interface LandingCountryBenefit {
  country: CountryCode;
  benefitBadge: string;
  title: string;
  description: string;
}

export interface LandingPainItem {
  tag: string;
  title: string;
  description: string;
}

export interface LandingStepItem {
  step: string;
  title: string;
  description: string;
}

export interface LandingSampleCard {
  country: CountryCode;
  benefitBadge: string;
  era: string;
  relativeName: string;
  relationLabel: string;
  city: string;
  linkedAncestor: string;
  archiveSource: string;
  heritageHint: string;
}

export interface LandingFaqItem {
  question: string;
  answer: string;
}

export interface LandingTranslations {
  headerTagline: string;
  hero: {
    badge: string;
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    trustItems: [string, string, string];
    preview: {
      treeTitle: string;
      timeBadge: string;
      you: string;
      mother: string;
      father: string;
      foundBadge: string;
      benefitsList: [
        { country: CountryCode; label: string },
        { country: CountryCode; label: string },
        { country: CountryCode; label: string },
      ];
      outcomeNote: string;
    };
    quickCheck: {
      title: string;
      badge: string;
      subtitle: string;
      surnameLabel: string;
      surnamePlaceholder: string;
      placeLabel: string;
      placePlaceholder: string;
      yearLabel: string;
      yearPlaceholder: string;
      popularCities: [string, string, string, string];
      submitBtn: string;
      fullTreeLink: string;
      validationEmpty: string;
    };
  };
  countries: {
    eyebrow: string;
    title: string;
    subtitle: string;
    cta: string;
    items: [
      LandingCountryBenefit,
      LandingCountryBenefit,
      LandingCountryBenefit,
      LandingCountryBenefit,
      LandingCountryBenefit,
      LandingCountryBenefit,
    ];
  };
  pains: {
    eyebrow: string;
    title: string;
    subtitle: string;
    items: [LandingPainItem, LandingPainItem, LandingPainItem, LandingPainItem];
    bridgeBanner: string;
  };
  howItWorks: {
    eyebrow: string;
    title: string;
    steps: [LandingStepItem, LandingStepItem, LandingStepItem];
  };
  sampleReport: {
    eyebrow: string;
    title: string;
    subtitle: string;
    highlights: [string, string, string, string];
    sampleBadge: string;
    linkedLabel: string;
    archiveLabel: string;
    heritageLabel: string;
    cards: [LandingSampleCard, LandingSampleCard];
    pricingNote: string;
  };
  faq: {
    eyebrow: string;
    title: string;
    items: LandingFaqItem[];
  };
  finalCta: {
    title: string;
    subtitle: string;
    button: string;
    stickyMobileCta: string;
  };
  disclaimer: string;
}

export const LANDING_TRANSLATIONS: Record<Locale, LandingTranslations> = {
  en: {
    headerTagline: "EU Passport Check",
    hero: {
      badge: "EU Passport & Residence Permit by Roots • 60-Second Check",
      title:
        "Could your grandparents' roots qualify you for an EU passport or residence permit?",
      subtitle:
        "Enter just the family names you remember in a simple family tree. In 60 seconds, discover if your ancestry connects to Poland, Latvia, Germany, Lithuania, Romania, or Israel—and which citizenship or residency paths may apply.",
      primaryCta: "Check My Eligibility — Free",
      secondaryCta: "See Eligible Countries & Benefits",
      trustItems: [
        "Free 60-second check",
        "No birth certificates needed yet",
        "Just enter names you remember",
      ],
      preview: {
        treeTitle: "Your Roots → Citizenship Leads",
        timeBadge: "60 sec",
        you: "You",
        mother: "Mother",
        father: "Father",
        foundBadge: "ELIGIBILITY LEADS FOUND",
        benefitsList: [
          { country: "PL", label: "Karta Polaka / EU Passport" },
          { country: "LV", label: "Pre-1940 Citizen Lineage" },
          { country: "DE", label: "German Descent Track" },
        ],
        outcomeNote: "Instant country, archive & residency pathway screening",
      },
      quickCheck: {
        title: "Quick Check by 1 Ancestor",
        badge: "Free • 15 sec",
        subtitle:
          "Enter a grandparent or great-grandparent (born before 1945) — maiden surnames work best.",
        surnameLabel: "Ancestor surname (or maiden name)",
        surnamePlaceholder: "e.g. Kowalska, Schneider, Melnik",
        placeLabel: "Birthplace (town / region)",
        placePlaceholder: "e.g. Lviv, Chernivtsi",
        yearLabel: "Year",
        yearPlaceholder: "1932",
        popularCities: ["Lviv", "Chernivtsi", "Engels", "Chișinău"],
        submitBtn: "Check My Roots Free",
        fullTreeLink: "Or build a full 4-generation tree — free →",
        validationEmpty:
          "Enter at least a surname or birthplace to run the check.",
      },
    },
    countries: {
      eyebrow: "CITIZENSHIP & RESIDENCY BY ANCESTRY",
      title: "Where your roots can unlock a second passport or residence permit",
      subtitle:
        "European countries grant citizenship, permanent residency, or fast-track legal status to descendants of former citizens and historical communities.",
      cta: "Check which countries match my family",
      items: [
        {
          country: "PL",
          benefitBadge: "EU Passport / Karta Polaka",
          title: "Polish Citizenship & Residency",
          description:
            "Descendants of interwar Polish citizens (1920–1939) or Polish-origin grandparents can qualify for Karta Polaka permanent residency or citizenship by descent.",
        },
        {
          country: "LV",
          benefitBadge: "EU Citizenship",
          title: "Latvian Restoration by Descent",
          description:
            "If an ancestor held Latvian citizenship before June 1940 (or was exiled from Latvia), descendants may claim full EU citizenship.",
        },
        {
          country: "DE",
          benefitBadge: "EU Passport / Resettlement",
          title: "German Ancestry Pathways",
          description:
            "German roots or wartime displacement can open § 4 BVFG (Spätaussiedler), Art. 116 GG, or § 15 StAG citizenship restitution.",
        },
        {
          country: "LT",
          benefitBadge: "Dual EU Citizenship",
          title: "Lithuanian Citizen Lineage",
          description:
            "Descendants of citizens who lived in pre-1940 Lithuania and departed before 1990 are often eligible to restore dual Lithuanian & EU citizenship.",
        },
        {
          country: "RO",
          benefitBadge: "EU Passport (Art. 11)",
          title: "Romanian Restoration",
          description:
            "Ancestors born in 1918–1940 Greater Romania territories (including Bukovina and Bessarabia) can qualify descendants for an EU passport.",
        },
        {
          country: "IL",
          benefitBadge: "Israeli Passport",
          title: "Law of Return (Israel)",
          description:
            "At least one Jewish grandparent can qualify you and your family for Israeli citizenship and immediate passport rights.",
        },
      ],
    },
    pains: {
      eyebrow: "WHY MOST PEOPLE MISS OUT",
      title: "Why millions qualify for a second passport—without ever checking",
      subtitle:
        "Finding citizenship-by-descent leads shouldn't require hiring an expensive immigration firm before you even know if a connection exists.",
      items: [
        {
          tag: "Hidden borders",
          title: "1918–1945 border shifts hid EU eligibility",
          description:
            "A grandparent's hometown may have been inside Poland, Latvia, Lithuania, Romania, or Germany—giving you citizenship or residency rights you never knew about.",
        },
        {
          tag: "€1,500+ retainers",
          title: "Immigration lawyers charge thousands upfront",
          description:
            "Agencies demand €1,500–€5,000 before telling you whether your family surname or lineage even points to an eligible country.",
        },
        {
          tag: "Missing papers",
          title: "You only remember names, not certificates",
          description:
            "Traditional legal questionnaires stall immediately if you don't have old birth years, exact villages, or archive volume numbers.",
        },
        {
          tag: "Archive maze",
          title: "Foreign registries take months to navigate",
          description:
            "Checking Polish, Latvian, German, and Romanian spelling variants across scattered foreign databases is overwhelming alone.",
        },
      ],
      bridgeBanner:
        "You don't need old birth certificates or expensive lawyers just to see if you have a lead. Enter the names you know and check your family roots in 60 seconds.",
    },
    howItWorks: {
      eyebrow: "HOW IT WORKS",
      title: "From family names to passport & residency leads in 3 steps",
      steps: [
        {
          step: "01",
          title: "Enter the family names you know",
          description:
            "Start with your name and tap “+ Add Parents” up to 4 generations. Partial names and missing dates are completely fine.",
        },
        {
          step: "02",
          title: "Instant heritage & archive scan",
          description:
            "In ~4 seconds we match your surnames against historical border regions, European registries, and ancestry program criteria.",
        },
        {
          step: "03",
          title: "Explore matched countries & pathways",
          description:
            "See which countries match your family, which ancestor connects you, and which citizenship or residence permit tracks apply.",
        },
      ],
    },
    sampleReport: {
      eyebrow: "WHAT YOU DISCOVER",
      title: "Inside your family roots report",
      subtitle:
        "Every discovery links a person in your family tree to historical regions, potential relatives, archive sources, and residency or citizenship paths.",
      highlights: [
        "Matched citizenship & residence permit tracks",
        "Potential relatives & historical cities",
        "Exact qualifying ancestor in your tree",
        "Archive institutions & interwar eras",
      ],
      sampleBadge: "Example Result",
      linkedLabel: "Qualifying ancestor in your tree",
      archiveLabel: "Archive record",
      heritageLabel: "Passport / residency clue",
      cards: [
        {
          country: "PL",
          benefitBadge: "EU Passport / Karta Polaka",
          era: "1924–1938",
          relativeName: "Jan Kowalski",
          relationLabel: "Possible great-uncle branch",
          city: "Kraków, Poland",
          linkedAncestor: "Maria Kowalska (Maternal Grandmother)",
          archiveSource: "Archiwum Państwowe w Lublinie",
          heritageHint:
            "Polish ancestors — potential eligibility for Karta Polaka (permanent residency) or EU citizenship by descent.",
        },
        {
          country: "LV",
          benefitBadge: "EU Citizenship Lead",
          era: "1921–1940",
          relativeName: "Marta Berzina",
          relationLabel: "Latvian parish family branch",
          city: "Riga, Latvia",
          linkedAncestor: "Anna Berzina (Paternal Grandmother)",
          archiveSource: "Latvian State Historical Archive (LVVA, Riga)",
          heritageHint:
            "Pre-1940 Latvian citizen lineage — worth verifying for Latvian EU citizenship restoration.",
        },
      ],
      pricingNote:
        "Building your tree and checking matched countries is free. If you want to unlock full relative names and archive sources, it's a single optional €5—no subscription.",
    },
    faq: {
      eyebrow: "QUESTIONS & ANSWERS",
      title: "Frequently asked questions",
      items: [
        {
          question:
            "Can a grandparent or great-grandparent really qualify me for an EU passport or residence permit?",
          answer:
            "Yes. Several European countries—including Poland, Latvia, Lithuania, Romania, and Germany—grant citizenship or permanent residency by descent if you can trace an ancestor to their pre-war borders or citizen registries.",
        },
        {
          question: "What if I don't have old birth certificates or exact dates yet?",
          answer:
            "That is normal. You only enter the names you remember in the family tree—even partial names are enough to run the check and see which countries and pathways may apply.",
        },
        {
          question: "Is it free to check my roots?",
          answer:
            "Yes. Checking your ancestors, viewing the 1918–1945 border map, surname archival spellings, and open-archive records with source links is 100% free. Optional one-time packages (€5 Deep Archive + Letters or €15 Full Citizenship Dossier) add gated archive queries, regional metric-book fonds, ready-to-send letters, document OCR, and a 2026 legal roadmap — with no subscriptions.",
        },
        {
          question: "Does this replace an immigration lawyer?",
          answer:
            "Think of it as your smart first step before spending €1,500+ on legal counsel: it quickly shows which countries and ancestral lines are worth pursuing. Final passport applications should always be verified with official archives or a licensed attorney.",
        },
      ],
    },
    finalCta: {
      title: "Find out if your roots open the door to an EU passport or residency",
      subtitle:
        "Build your simple family tree in under 60 seconds and check your matching countries for free.",
      button: "Check My Eligibility — Free",
      stickyMobileCta: "Check Passport Eligibility — Free",
    },
    disclaimer:
      "Roots Radar — informational OSINT research tool across public archives and historical borders. Not formal legal advice.",
  },
  ru: {
    headerTagline: "Проверка паспорта ЕС",
    hero: {
      badge: "Паспорт ЕС и ВНЖ по корням • Проверка за 60 секунд",
      title:
        "Проверьте, дают ли корни ваших предков право на паспорт ЕС или ВНЖ",
      subtitle:
        "Укажите в простом дереве только те имена родных, которые помните. За 60 секунд узнайте, есть ли у семьи связь с Польшей, Латвией, Германией, Литвой, Румынией или Израилем — и какие программы гражданства или ВНЖ могут подойти.",
      primaryCta: "Проверить право по корням — Бесплатно",
      secondaryCta: "Какие страны и льготы доступны",
      trustItems: [
        "Проверка за 60 секунд",
        "Без свидетельств и точных дат",
        "Нужны только имена, которые помните",
      ],
      preview: {
        treeTitle: "Ваши корни → Зацепки на ВНЖ и паспорт",
        timeBadge: "60 сек",
        you: "Вы",
        mother: "Мама",
        father: "Папа",
        foundBadge: "НАЙДЕНЫ ПРОГРАММЫ",
        benefitsList: [
          { country: "PL", label: "Карта Поляка / Паспорт ЕС" },
          { country: "LV", label: "Гражданство до 1940 г." },
          { country: "DE", label: "Немецкая линия (BVFG / StAG)" },
        ],
        outcomeNote: "Быстрый скрининг стран, архивов и оснований для ВНЖ",
      },
      quickCheck: {
        title: "Быстрая проверка по 1 предку",
        badge: "Бесплатно • 15 сек",
        subtitle:
          "Введите данные бабушки, дедушки или прадеда (до 1945 г.) — девичьи фамилии дают лучшие находки.",
        surnameLabel: "Фамилия предка (можно девичью)",
        surnamePlaceholder: "напр. Ковальская, Шнайдер, Мельник",
        placeLabel: "Город / село рождения",
        placePlaceholder: "напр. Львов, Черновцы",
        yearLabel: "Год",
        yearPlaceholder: "1932",
        popularCities: ["Львов", "Черновцы", "Энгельс", "Кишинёв"],
        submitBtn: "Проверить корни бесплатно",
        fullTreeLink: "Или собрать полное дерево (до 4 поколений) — бесплатно →",
        validationEmpty:
          "Введите хотя бы фамилию или город рождения предка.",
      },
    },
    countries: {
      eyebrow: "ГРАЖДАНСТВО И ВНЖ ПО ПРОИСХОЖДЕНИЮ",
      title: "Где ваши корни могут открыть второй паспорт или вид на жительство",
      subtitle:
        "Многие европейские страны выдают паспорта или постоянный ВНЖ потомкам граждан, живших на их территории в 1918–1945 гг.",
      cta: "Проверить, какие страны подходят моей семье",
      items: [
        {
          country: "PL",
          benefitBadge: "Паспорт ЕС / Карта Поляка",
          title: "Польша: Карта Поляка и гражданство",
          description:
            "Польские корни или предки из границ Польши 1920–1939 гг. дают право на Карту Поляка (ПМЖ и быстрое гражданство ЕС).",
        },
        {
          country: "LV",
          benefitBadge: "Гражданство ЕС",
          title: "Латвия: восстановление гражданства",
          description:
            "Если предок был гражданином Латвии до июня 1940 года, потомки во многих случаях могут восстановить паспорт ЕС.",
        },
        {
          country: "DE",
          benefitBadge: "Паспорт ЕС / ПМЖ",
          title: "Германия: линии переселения",
          description:
            "Немецкие корни или семейная история депортации могут открыть программы § 4 BVFG (поздние переселенцы), Art. 116 GG или § 15 StAG.",
        },
        {
          country: "LT",
          benefitBadge: "Второе гражданство ЕС",
          title: "Литва: репатриация по предкам",
          description:
            "Потомки граждан Литвы, проживавших в стране до 1940 года, часто сохраняют право на восстановление двойного гражданства.",
        },
        {
          country: "RO",
          benefitBadge: "Паспорт ЕС (ст. 11)",
          title: "Румыния: Буковина и Бессарабия",
          description:
            "Рождение бабушки или прадеда в границах Румынии 1918–1940 гг. — прямое основание для оформления румынского паспорта ЕС.",
        },
        {
          country: "IL",
          benefitBadge: "Паспорт Израиля",
          title: "Израиль: Закон о возвращении",
          description:
            "Наличие хотя бы одной еврейской бабушки или дедушки даёт право на репатриацию, гражданство и загранпаспорт.",
        },
      ],
    },
    pains: {
      eyebrow: "ПОЧЕМУ ЛЮДИ УПУСКАЮТ ЭТОТ ШАНС",
      title: "Миллионы имеют право на второй паспорт — но даже не проверяют",
      subtitle:
        "Чтобы понять, есть ли у семьи шанс на ВНЖ или паспорт ЕС, не обязательно сразу отдавать тысячи евро юристам.",
      items: [
        {
          tag: "Скрытые границы",
          title: "Границы 1918–1945 гг. скрыли ваше право",
          description:
            "Город ваших дедушек мог входить в Польшу, Латвию, Литву, Румынию или Германию — а значит, у вас могут быть основания для паспорта или ВНЖ.",
        },
        {
          tag: "€1500+ сразу",
          title: "Иммиграционные юристы берут предоплату заранее",
          description:
            "Агентства требуют €1500–€5000 ещё до того, как становится понятно, ведут ли ваши фамилии хоть к какой-то стране.",
        },
        {
          tag: "Нет документов",
          title: "Вы помните только имена, без старых справок",
          description:
            "Сложные юридические анкеты требуют точных дат и номеров ЗАГС, из-за чего люди бросают проверку на первом шаге.",
        },
        {
          tag: "Сложные архивы",
          title: "Национальные базы разбросаны на разных языках",
          description:
            "Проверять польские, латышские, немецкие и румынские написания фамилий вручную по десяткам архивов слишком сложно.",
        },
      ],
      bridgeBanner:
        "Вам не нужны старые справки ЗАГС и дорогие юристы, чтобы просто проверить зацепки. Введите известные имена и проверьте корни за 60 секунд.",
    },
    howItWorks: {
      eyebrow: "КАК ЭТО РАБОТАЕТ",
      title: "От имён в семье к зацепкам на гражданство за 3 шага",
      steps: [
        {
          step: "01",
          title: "Впишите имена родных, кого помните",
          description:
            "Начните с себя и нажимайте «+ Добавить родителей» до 4 поколений. Подойдут даже неполные имена без дат.",
        },
        {
          step: "02",
          title: "Мгновенный поиск связей (~4 сек)",
          description:
            "Сервис проверяет фамилии предков по европейским архивам, историческим регионам и критериям программ по корням.",
        },
        {
          step: "03",
          title: "Изучите найденные страны и программы",
          description:
            "Увидьте, какие страны подходят вашей семье, через кого из предков идёт связь и какие пути к ВНЖ или паспорту открываются.",
        },
      ],
    },
    sampleReport: {
      eyebrow: "ЧТО ВЫ УЗНАЕТЕ",
      title: "Что показывает отчёт по семейным корням",
      subtitle:
        "Каждая находка связывает конкретного человека из вашего дерева со страной, архивной записью и возможной программой ВНЖ или гражданства.",
      highlights: [
        "Подходящие программы паспорта и ВНЖ",
        "Исторические города и ветки родни",
        "Квалифицирующий предок из дерева",
        "Названия архивов и период записей",
      ],
      sampleBadge: "Пример находки",
      linkedLabel: "Квалифицирующий предок в дереве",
      archiveLabel: "Архивная запись",
      heritageLabel: "Шанс на паспорт / ВНЖ",
      cards: [
        {
          country: "PL",
          benefitBadge: "Паспорт ЕС / Карта Поляка",
          era: "1924–1938",
          relativeName: "Jan Ковальская",
          relationLabel: "Вероятная ветка двоюродного прадеда",
          city: "Краков, Польша",
          linkedAncestor: "Мария Ковальская (Бабушка по маме)",
          archiveSource: "Archiwum Państwowe w Lublinie",
          heritageHint:
            "Польские предки — потенциальное право на Карту Поляка (ПМЖ) или гражданство ЕС по происхождению.",
        },
        {
          country: "LV",
          benefitBadge: "Зацепка на паспорт Латвии",
          era: "1921–1940",
          relativeName: "Marta Берзиня",
          relationLabel: "Латвийская приходская ветка семьи",
          city: "Рига, Латвия",
          linkedAncestor: "Анна Берзиня (Бабушка по папе)",
          archiveSource: "Latvian State Historical Archive (LVVA, Riga)",
          heritageHint:
            "Линия граждан Латвии до 1940 г. — стоит проверить для восстановления латвийского гражданства ЕС.",
        },
      ],
      pricingNote:
        "Сборка дерева и проверка стран бесплатны. Если захотите открыть полные имена родственников и архивные источники, это разовые €5 без подписки.",
    },
    faq: {
      eyebrow: "ВОПРОСЫ И ОТВЕТЫ",
      title: "Частые вопросы",
      items: [
        {
          question:
            "Правда ли, что бабушка или прадедушка могут дать право на паспорт ЕС или ВНЖ?",
          answer:
            "Да. Польша, Латвия, Литва, Румыния, Германия и ряд других стран предоставляют гражданство, репатриацию или постоянный ВНЖ, если подтверждается связь предка с их довоенной территорией или гражданами.",
        },
        {
          question: "Что если у меня нет старых свидетельств о рождении и точных дат?",
          answer:
            "Это нормально. В дерево нужно вписать только имена и фамилии, которые вы знаете — даже частичных данных хватит для первичной проверки стран.",
        },
        {
          question: "Проверка корней бесплатная?",
          answer:
            "Да. Проверка предков, интерактивная карта границ 1918–1945 гг., варианты написания фамилии и найденные записи в открытых архивах со ссылками — 100% бесплатно. Платные разовые пакеты (€5 «Архивный поиск + Письма» и €15 «Полное досье») нужны только по желанию, если вам требуются 7 закрытых баз, точные областные фонды, готовые письма в архивы, расшифровка справок и правовой аудит 2026 — без подписок.",
        },
        {
          question: "Заменяет ли этот сервис иммиграционного юриста?",
          answer:
            "Это быстрый первый шаг перед тем, как тратить €1500+ на юристов: вы сразу понимаете, в какой стране и по какой линии искать документы. Итоговое оформление статуса всегда подтверждается архивами или профильным адвокатом.",
        },
      ],
    },
    finalCta: {
      title: "Узнайте, открывают ли ваши корни путь к паспорту ЕС или ВНЖ",
      subtitle:
        "Соберите простое дерево семьи меньше чем за минуту и бесплатно проверьте подходящие страны.",
      button: "Проверить право по корням — Бесплатно",
      stickyMobileCta: "Проверить право на паспорт — Бесплатно",
    },
    disclaimer:
      "Roots Radar — информационный OSINT-сервис поиска по открытым архивам и историческим границам. Не является юридической консультацией.",
  },
  uk: {
    headerTagline: "Перевірка паспорта ЄС",
    hero: {
      badge: "Паспорт ЄС та ПМП за корінням • Перевірка за 60 секунд",
      title:
        "Перевірте, чи дає коріння ваших предків право на паспорт ЄС або посвідку на проживання",
      subtitle:
        "Вкажіть у простому дереві лише ті імена рідних, які пам'ятаєте. За 60 секунд дізнайтеся, чи має родина зв'язок із Польщею, Латвією, Німеччиною, Литвою, Румунією або Ізраїлем — і які програми громадянства чи ПМП можуть підійти.",
      primaryCta: "Перевірити право за корінням — Безкоштовно",
      secondaryCta: "Які країни та пільги доступні",
      trustItems: [
        "Перевірка за 60 секунд",
        "Без свідоцтв і точних дат",
        "Потрібні лише імена, які пам'ятаєте",
      ],
      preview: {
        treeTitle: "Ваше коріння → Зачіпки на ПМП і паспорт",
        timeBadge: "60 сек",
        you: "Ви",
        mother: "Мама",
        father: "Тато",
        foundBadge: "ЗНАЙДЕНО ПРОГРАМИ",
        benefitsList: [
          { country: "PL", label: "Карта Поляка / Паспорт ЄС" },
          { country: "LV", label: "Громадянство до 1940 р." },
          { country: "DE", label: "Німецька лінія (BVFG / StAG)" },
        ],
        outcomeNote: "Швидкий скринінг країн, архівів і підстав для ПМП",
      },
      quickCheck: {
        title: "Швидка перевірка за 1 предком",
        badge: "Безкоштовно • 15 сек",
        subtitle:
          "Введіть дані бабусі, дідуся або прадіда (до 1945 р.) — дівочі прізвища дають найкращі знахідки.",
        surnameLabel: "Прізвище предка (можна дівоче)",
        surnamePlaceholder: "напр. Ковальська, Шнайдер, Мельник",
        placeLabel: "Місто / село народження",
        placePlaceholder: "напр. Львів, Чернівці",
        yearLabel: "Рік",
        yearPlaceholder: "1932",
        popularCities: ["Львів", "Чернівці", "Енгельс", "Кишинів"],
        submitBtn: "Перевірити коріння безкоштовно",
        fullTreeLink: "Або зібрати повне дерево (до 4 поколінь) — безкоштовно →",
        validationEmpty:
          "Введіть хоча б прізвище або місто народження предка.",
      },
    },
    countries: {
      eyebrow: "ГРОМАДЯНСТВО ТА ПМП ЗА ПОХОДЖЕННЯМ",
      title: "Де ваше коріння може відкрити другий паспорт або посвідку на проживання",
      subtitle:
        "Багато європейських країн надають громадянство або постійний дозвіл на проживання нащадкам громадян, які жили на їхній території у 1918–1945 рр.",
      cta: "Перевірити, які країни підходять моїй родині",
      items: [
        {
          country: "PL",
          benefitBadge: "Паспорт ЄС / Карта Поляка",
          title: "Польща: Карта Поляка та громадянство",
          description:
            "Польське коріння або предки з кордонів Польщі 1920–1939 рр. дають право на Карту Поляка (ПМП і швидке громадянство ЄС).",
        },
        {
          country: "LV",
          benefitBadge: "Громадянство ЄС",
          title: "Латвія: відновлення громадянства",
          description:
            "Якщо предок був громадянином Латвії до червня 1940 року, нащадки в багатьох випадках можуть відновити паспорт ЄС.",
        },
        {
          country: "DE",
          benefitBadge: "Паспорт ЄС / ПМП",
          title: "Німеччина: лінії переселення",
          description:
            "Німецьке коріння або сімейна історія депортації можуть відкрити програми § 4 BVFG (пізні переселенці), Art. 116 GG або § 15 StAG.",
        },
        {
          country: "LT",
          benefitBadge: "Подвійне громадянство ЄС",
          title: "Литва: репатріація за предками",
          description:
            "Нащадки громадян Литви, які проживали в країні до 1940 року, часто зберігають право на відновлення подвійного громадянства.",
        },
        {
          country: "RO",
          benefitBadge: "Паспорт ЄС (ст. 11)",
          title: "Румунія: Буковина та Бессарабія",
          description:
            "Народження бабусі або прадіда в межах Румунії 1918–1940 рр. — пряма підстава для оформлення румунського паспорта ЄС.",
        },
        {
          country: "IL",
          benefitBadge: "Паспорт Ізраїлю",
          title: "Ізраїль: Закон про повернення",
          description:
            "Наявність хоча б однієї єврейської бабусі чи дідуся дає право на репатріацію, громадянство та закордонний паспорт.",
        },
      ],
    },
    pains: {
      eyebrow: "ЧОМУ ЛЮДИ ВТРАЧАЮТЬ ЦЕЙ ШАНС",
      title: "Мільйони мають право на другий паспорт — але навіть не перевіряють",
      subtitle:
        "Щоб зрозуміти, чи є в родини шанс на ПМП або паспорт ЄС, не обов'язково одразу віддавати тисячі євро юристам.",
      items: [
        {
          tag: "Приховані кордони",
          title: "Кордони 1918–1945 рр. приховали ваше право",
          description:
            "Містечко ваших дідусів могло входити до Польщі, Латвії, Литви, Румунії чи Німеччини — а отже, у вас можуть бути підстави для паспорта або ПМП.",
        },
        {
          tag: "€1500+ одразу",
          title: "Імміграційні юристи беруть передоплату наперед",
          description:
            "Агенції вимагають €1500–€5000 ще до того, як стає зрозуміло, чи ведуть ваші прізвища хоч до якоїсь країни.",
        },
        {
          tag: "Немає документів",
          title: "Ви пам'ятаєте лише імена, без старих довідок",
          description:
            "Складні юридичні анкети вимагають точних дат і номерів РАЦС, через що люди кидають перевірку на першому кроці.",
        },
        {
          tag: "Складні архіви",
          title: "Національні бази розкидані різними мовами",
          description:
            "Перевіряти польські, латиські, німецькі та румунські варіанти написання прізвищ вручну по десятках архівів занадто складно.",
        },
      ],
      bridgeBanner:
        "Вам не потрібні старі довідки РАЦС і дорогі юристи, щоб просто перевірити зачіпки. Введіть відомі імена та перевірте коріння за 60 секунд.",
    },
    howItWorks: {
      eyebrow: "ЯК ЦЕ ПРАЦЮЄ",
      title: "Від імен у родині до зачіпок на громадянство за 3 кроки",
      steps: [
        {
          step: "01",
          title: "Впишіть імена рідних, кого пам'ятаєте",
          description:
            "Почніть із себе та натискайте «+ Додати батьків» до 4 поколінь. Підійдуть навіть неповні імена без дат.",
        },
        {
          step: "02",
          title: "Миттєвий пошук зв'язків (~4 сек)",
          description:
            "Сервіс перевіряє прізвища предків за європейськими архівами, історичними регіонами та критеріями програм за корінням.",
        },
        {
          step: "03",
          title: "Перегляньте знайдені країни та програми",
          description:
            "Побачте, які країни підходять вашій родині, через кого з предків іде зв'язок та які шляхи до ПМП чи паспорта відкриваються.",
        },
      ],
    },
    sampleReport: {
      eyebrow: "ЩО ВИ ДІЗНАЄТЕСЯ",
      title: "Що показує звіт про родинне коріння",
      subtitle:
        "Кожна знахідка пов'язує конкретну людину з вашого дерева з країною, архівним записом і можливою програмою ПМП або громадянства.",
      highlights: [
        "Відповідні програми паспорта та ПМП",
        "Історичні міста й гілки рідні",
        "Кваліфікуючий предок із дерева",
        "Назви архівів та період записів",
      ],
      sampleBadge: "Приклад знахідки",
      linkedLabel: "Кваліфікуючий предок у дереві",
      archiveLabel: "Архівний запис",
      heritageLabel: "Шанс на паспорт / ПМП",
      cards: [
        {
          country: "PL",
          benefitBadge: "Паспорт ЄС / Карта Поляка",
          era: "1924–1938",
          relativeName: "Jan Ковальська",
          relationLabel: "Ймовірна гілка двоюрідного прадіда",
          city: "Краків, Польща",
          linkedAncestor: "Марія Ковальська (Бабуся по мамі)",
          archiveSource: "Archiwum Państwowe w Lublinie",
          heritageHint:
            "Польські предки — потенційне право на Карту Поляка (ПМП) або громадянство ЄС за походженням.",
        },
        {
          country: "LV",
          benefitBadge: "Зачіпка на паспорт Латвії",
          era: "1921–1940",
          relativeName: "Marta Берзіня",
          relationLabel: "Латвійська парафіяльна гілка родини",
          city: "Рига, Латвія",
          linkedAncestor: "Ганна Берзіня (Бабуся по татові)",
          archiveSource: "Latvian State Historical Archive (LVVA, Riga)",
          heritageHint:
            "Лінія громадян Латвії до 1940 р. — варто перевірити для відновлення латвійського громадянства ЄС.",
        },
      ],
      pricingNote:
        "Побудова дерева та перевірка країн безкоштовні. Якщо захочете відкрити повні імена родичів та архівні джерела, це разові €5 без підписки.",
    },
    faq: {
      eyebrow: "ЗАПИТАННЯ ТА ВІДПОВІДІ",
      title: "Часті запитання",
      items: [
        {
          question:
            "Чи справді бабуся або прадідусь можуть дати право на паспорт ЄС чи ПМП?",
          answer:
            "Так. Польща, Латвія, Литва, Румунія, Німеччина та низка інших країн надають громадянство, репатріацію або постійний дозвіл на проживання, якщо підтверджується зв'язок предка з їхньою довоєнною територією або громадянами.",
        },
        {
          question:
            "Що робити, якщо в мене немає старих свідоцтв про народження й точних дат?",
          answer:
            "Це нормально. У дерево потрібно вписати лише імена та прізвища, які ви знаєте — навіть часткових даних вистачить для первинного скринінгу країн.",
        },
        {
          question: "Перевірка коріння безкоштовна?",
          answer:
            "Так. Перевірка предків, інтерактивна мапа кордонів 1918–1945 рр., варіанти написання прізвища та знайдені записи у відкритих архівах із посиланнями — 100% безкоштовно. Платні разові пакети (€5 «Архівний пошук + Листи» та €15 «Повне досьє») потрібні лише за бажанням, якщо вам потрібні 7 закритих баз, точні обласні фонди, готові листи до архівів, розшифровка довідок і правовий аудит 2026 — без підписок.",
        },
        {
          question: "Чи замінює цей сервіс імміграційного юриста?",
          answer:
            "Це швидкий перший крок перед тим, як витрачати €1500+ на юристів: ви одразу розумієте, в якій країні та за якою лінією шукати документи. Підсумкове оформлення статусу завжди підтверджується архівами або профільним адвокатом.",
        },
      ],
    },
    finalCta: {
      title: "Дізнайтеся, чи відкриває ваше коріння шлях до паспорта ЄС або ПМП",
      subtitle:
        "Зберіть просте дерево родини менш ніж за хвилину і безкоштовно перевірте відповідні країни.",
      button: "Перевірити право за корінням — Безкоштовно",
      stickyMobileCta: "Перевірити право на паспорт — Безкоштовно",
    },
    disclaimer:
      "Roots Radar — інформаційний OSINT-сервіс пошуку за відкритими архівами та історичними кордонами. Не є юридичною консультацією.",
  },
};
