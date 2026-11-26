import { analyzeSurnames } from "@/lib/onomastics/surnameSignals";
import {
  formatPersonDisplayName,
  hasPersonAnyName,
  type FamilyTreeState,
  type MockRelativeMatch,
  type MockScanResult,
  type TreePerson,
} from "@/lib/tree/treeTypes";
import type { CountryCode, Locale } from "@/lib/types";

interface CountryTemplate {
  cities: [Record<Locale, string>, Record<Locale, string>];
  archives: [string, string];
  sampleFirstNames: [string, string];
  eras: [string, string];
  relationLabels: [Record<Locale, string>, Record<Locale, string>];
  citizenshipHint: Record<Locale, string>;
}

const COUNTRY_TEMPLATES: Record<CountryCode, CountryTemplate> = {
  PL: {
    cities: [
      { en: "Kraków, Poland", ru: "Краков, Польша", uk: "Краків, Польща" },
      { en: "Lublin, Poland", ru: "Люблин, Польша", uk: "Люблін, Польща" },
    ],
    archives: [
      "Archiwum Państwowe w Lublinie",
      "Kraków Civil & Parish Registry (1920–1939)",
    ],
    sampleFirstNames: ["Jan", "Zofia"],
    eras: ["1924–1938", "1919–1934"],
    relationLabels: [
      {
        en: "Possible great-uncle branch",
        ru: "Вероятная ветка двоюродного прадеда",
        uk: "Ймовірна гілка двоюрідного прадіда",
      },
      {
        en: "2nd cousin family line",
        ru: "Линия троюродных родственников",
        uk: "Лінія троюрідних родичів",
      },
    ],
    citizenshipHint: {
      en: "Polish ancestors (Karta Polaka or citizenship by descent if interwar residency is confirmed).",
      ru: "Польская линия — возможна Карта Поляка или подтверждение гражданства при наличии документов 1920–1939 гг.",
      uk: "Польська лінія — можлива Карта Поляка або підтвердження громадянства за наявності документів 1920–1939 рр.",
    },
  },
  LV: {
    cities: [
      { en: "Riga, Latvia", ru: "Рига, Латвия", uk: "Рига, Латвія" },
      { en: "Daugavpils, Latvia", ru: "Даугавпилс, Латвия", uk: "Даугавпілс, Латвія" },
    ],
    archives: [
      "Latvian State Historical Archive (LVVA, Riga)",
      "Daugavpils Interwar Population Register",
    ],
    sampleFirstNames: ["Jānis", "Marta"],
    eras: ["1921–1940", "1927–1939"],
    relationLabels: [
      {
        en: "Latvian parish family branch",
        ru: "Латвийская приходская ветка семьи",
        uk: "Латвійська парафіяльна гілка родини",
      },
      {
        en: "Possible cousin line in Vidzeme",
        ru: "Возможная ветка кузенов в Латвии",
        uk: "Можлива гілка кузенів у Латвії",
      },
    ],
    citizenshipHint: {
      en: "Latvian ancestry — worth checking pre-1940 Latvian citizen registries.",
      ru: "Прибалтийский след — стоит проверить довоенные паспорта и домовые книги Латвии до 1940 г.",
      uk: "Балтійський слід — варто перевірити довоєнні паспорти та будинкові книги Латвії до 1940 р.",
    },
  },
  LT: {
    cities: [
      { en: "Vilnius, Lithuania", ru: "Вильнюс, Литва", uk: "Вільнюс, Литва" },
      { en: "Kaunas, Lithuania", ru: "Каунас, Литва", uk: "Каунас, Литва" },
    ],
    archives: [
      "Lithuanian State Historical Archive (LVIA)",
      "Kaunas Municipal Resident Index (1922–1940)",
    ],
    sampleFirstNames: ["Jonas", "Ona"],
    eras: ["1923–1939", "1928–1940"],
    relationLabels: [
      {
        en: "Possible maternal-side cousins",
        ru: "Возможная родня по материнской линии",
        uk: "Можлива рідня по материнській лінії",
      },
      {
        en: "Pre-1940 Kaunas family record",
        ru: "Довоенная семейная запись в Литве",
        uk: "Довоєнний сімейний запис у Литві",
      },
    ],
    citizenshipHint: {
      en: "Lithuanian ancestry (if an ancestor held Lithuanian citizenship before June 1940).",
      ru: "Литовские корни — проверьте, было ли у предков гражданство Литвы до 1940 года.",
      uk: "Литовське коріння — перевірте, чи мали предки громадянство Литви до 1940 року.",
    },
  },
  DE: {
    cities: [
      { en: "Leipzig, Germany", ru: "Лейпциг, Германия", uk: "Лейпциг, Німеччина" },
      { en: "Königsberg / East Prussia", ru: "Восточная Пруссия / Кёнигсберг", uk: "Східна Пруссія / Кенігсберг" },
    ],
    archives: [
      "Bundesarchiv — EWZ & Heimatortskartei",
      "Standesamt Civil Registry Index",
    ],
    sampleFirstNames: ["Heinrich", "Frieda"],
    eras: ["1918–1943", "1925–1941"],
    relationLabels: [
      {
        en: "Germanic surname branch",
        ru: "Немецкая ветка однофамильцев / родни",
        uk: "Німецька гілка однофамільців / рідні",
      },
      {
        en: "1940s resettlement file match",
        ru: "Совпадение в карточках переселенцев",
        uk: "Збіг у картках переселенців",
      },
    ],
    citizenshipHint: {
      en: "Potential German heritage (Spätaussiedler § 4 BVFG or StAG § 15 / Art. 116 GG).",
      ru: "Немецкая зацепка — потенциально релевантно для программ поздних переселенцев (§ 4 BVFG / § 15 StAG).",
      uk: "Німецька зачіпка — потенційно релевантно для програм пізніх переселенців (§ 4 BVFG / § 15 StAG).",
    },
  },
  RO: {
    cities: [
      { en: "Iași, Romania", ru: "Яссы, Румыния", uk: "Ясси, Румунія" },
      { en: "Chernivtsi / Bukovina", ru: "Черновцы (Буковина, 1918–1940)", uk: "Чернівці (Буковина, 1918–1940)" },
    ],
    archives: [
      "Romanian National Archives (Bukovina & Bessarabia)",
      "Iași Interwar Civil Registry",
    ],
    sampleFirstNames: ["Ion", "Elena"],
    eras: ["1920–1940", "1926–1939"],
    relationLabels: [
      {
        en: "Interwar Greater Romania family link",
        ru: "Семейная запись периода 1918–1940 гг.",
        uk: "Сімейний запис періоду 1918–1940 рр.",
      },
      {
        en: "Possible Bukovina branch",
        ru: "Возможная ветка на Буковине",
        uk: "Можлива гілка на Буковині",
      },
    ],
    citizenshipHint: {
      en: "Romania Article 11 citizenship restoration if an ancestor was born in 1918–1940 Romanian borders.",
      ru: "Гражданство Румынии по ст. 11 — если предок родился в границах Румынии 1918–1940 гг.",
      uk: "Громадянство Румунії за ст. 11 — якщо предок народився в межах Румунії 1918–1940 рр.",
    },
  },
  IL: {
    cities: [
      { en: "Tel Aviv / Mandate Archives", ru: "Тель-Авив / архив алии", uk: "Тель-Авів / архів алії" },
      { en: "Vilnius / Pale Records", ru: "Вильно / еврейские метрики", uk: "Вільно / єврейські метрики" },
    ],
    archives: [
      "Central Zionist Archives & Yad Vashem Pages",
      "JewishGen Interwar Community Registry",
    ],
    sampleFirstNames: ["David", "Miriam"],
    eras: ["1922–1944", "1918–1937"],
    relationLabels: [
      {
        en: "Jewish community & relative match",
        ru: "Совпадение в еврейских общинных списках",
        uk: "Збіг у єврейських общинних списках",
      },
      {
        en: "1940s evacuation & family branch",
        ru: "Списки эвакуации и родственная ветка",
        uk: "Списки евакуації та родинна гілка",
      },
    ],
    citizenshipHint: {
      en: "Jewish ancestry signals — potentially relevant to Israel's Law of Return.",
      ru: "Признаки еврейских корней — может подходить под Закон о возвращении (Израиль).",
      uk: "Ознаки єврейського коріння — може підходити під Закон про повернення (Ізраїль).",
    },
  },
  HU: {
    cities: [
      { en: "Debrecen, Hungary", ru: "Дебрецен, Венгрия", uk: "Дебрецен, Угорщина" },
      { en: "Berehove / Historical Hungary", ru: "Берегово / Закарпатье", uk: "Берегове / Закарпаття" },
    ],
    archives: [
      "Hungarian National Archives (MNL)",
      "Subcarpathian Parish Marriage Index",
    ],
    sampleFirstNames: ["István", "Ilona"],
    eras: ["1915–1938", "1922–1942"],
    relationLabels: [
      {
        en: "Carpathian / Hungarian family branch",
        ru: "Венгерско-закарпатская ветка семьи",
        uk: "Угорсько-закарпатська гілка родини",
      },
      {
        en: "Parish birth record match",
        ru: "Совпадение в церковных метриках",
        uk: "Збіг у церковних метриках",
      },
    ],
    citizenshipHint: {
      en: "Hungary Simplified Naturalization (if an ancestor lived in historical Kingdom of Hungary borders).",
      ru: "Упрощённая натурализация Венгрии при подтверждении предков из Закарпатья / Венгрии.",
      uk: "Спрощена натуралізація Угорщини за умови підтвердження предків із Закарпаття / Угорщини.",
    },
  },
  BG: {
    cities: [
      { en: "Varna, Bulgaria", ru: "Варна, Болгария", uk: "Варна, Болгарія" },
      { en: "Bolhrad / Bessarabia", ru: "Болград (Бессарабия)", uk: "Болград (Бессарабія)" },
    ],
    archives: [
      "Bulgarian State Archives Agency",
      "Bessarabian Bulgarian Parish Registry",
    ],
    sampleFirstNames: ["Georgi", "Elena"],
    eras: ["1920–1939", "1925–1940"],
    relationLabels: [
      {
        en: "Bulgarian diaspora branch",
        ru: "Болгарская диаспорная ветка",
        uk: "Болгарська діаспорна гілка",
      },
      {
        en: "Historical parish record",
        ru: "Запись приходской книги",
        uk: "Запис парафіяльної книги",
      },
    ],
    citizenshipHint: {
      en: "Bulgarian citizenship by origin if documentary ancestry is established.",
      ru: "Болгарское происхождение — возможна подача по корням при наличии документов.",
      uk: "Болгарське походження — можлива подача за корінням за наявності документів.",
    },
  },
  GR: {
    cities: [
      { en: "Thessaloniki, Greece", ru: "Салоники, Греция", uk: "Салоніки, Греція" },
      { en: "Kavala, Greece", ru: "Кавала, Греция", uk: "Кавала, Греція" },
    ],
    archives: [
      "General State Archives of Greece (GAK)",
      "Northern Greece Refugee Registry",
    ],
    sampleFirstNames: ["Nikos", "Eleni"],
    eras: ["1922–1939", "1926–1940"],
    relationLabels: [
      {
        en: "Greek diaspora family line",
        ru: "Греческая родовая ветка",
        uk: "Грецька родова гілка",
      },
      {
        en: "Civil registry surname match",
        ru: "Совпадение фамилии в муниципальном реестре",
        uk: "Збіг прізвища в муніципальному реєстрі",
      },
    ],
    citizenshipHint: {
      en: "Greek ancestry pathways (Omogeneis / Article 15).",
      ru: "Греческие корни — релевантно для программы репатриации в Грецию.",
      uk: "Грецьке коріння — релевантно для програми репатріації до Греції.",
    },
  },
};

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function maskName(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => {
      if (part.length <= 1) return "•";
      return (
        part.charAt(0) + "•".repeat(Math.min(Math.max(part.length - 1, 3), 7))
      );
    })
    .join(" ");
}

function pickBestSurname(person: TreePerson, fallbackSurnames: string[]): string {
  if (person.lastName.trim()) return person.lastName.trim();
  if (fallbackSurnames.length > 0) return fallbackSurnames[0];
  if (person.firstName.trim()) return person.firstName.trim();
  return "Kowalski";
}

export function generateMockResults(
  tree: FamilyTreeState,
  locale: Locale
): MockScanResult {
  const filledPeople = Object.values(tree)
    .filter(hasPersonAnyName)
    .sort((a, b) => b.generation - a.generation);

  const uniqueSurnames = Array.from(
    new Set(
      filledPeople
        .map((p) => p.lastName.trim())
        .filter(Boolean)
    )
  );

  const fallbackTokens = Array.from(
    new Set(
      filledPeople
        .map((p) => p.firstName.trim())
        .filter(Boolean)
    )
  );

  const surnamesForAnalysis =
    uniqueSurnames.length > 0 ? uniqueSurnames : fallbackTokens;

  const seedInput =
    filledPeople.map(formatPersonDisplayName).join("|") || "roots-demo";
  const seed = hashString(seedInput);

  // Use real surname heuristics first so Polish/Latvian/German/Jewish names feel smart
  const detectedSignals = analyzeSurnames(surnamesForAnalysis);
  const countrySet: CountryCode[] = [];

  for (const sig of detectedSignals) {
    for (const c of sig.countries) {
      if (!countrySet.includes(c) && countrySet.length < 3) {
        countrySet.push(c);
      }
    }
  }

  // Always include relatable European countries (biased toward Poland & Latvia)
  const fallbackPool: CountryCode[] = ["PL", "LV", "DE", "LT", "RO"];
  const startOffset = seed % 2 === 0 ? 0 : 1; // Alternates starting PL or LV first
  for (let i = 0; i < fallbackPool.length && countrySet.length < 3; i += 1) {
    const candidate = fallbackPool[(i + startOffset) % fallbackPool.length];
    if (!countrySet.includes(candidate)) {
      countrySet.push(candidate);
    }
  }

  // Ensure 2 or 3 countries cleanly
  const matchedCountries = countrySet.slice(0, 3);

  // Pair matches with actual entered ancestors (or self if only self entered)
  const anchorPool =
    filledPeople.length > 0
      ? filledPeople
      : [tree.self];

  const matchCount = Math.min(4, Math.max(3, matchedCountries.length));
  const matches: MockRelativeMatch[] = [];

  for (let idx = 0; idx < matchCount; idx += 1) {
    const country = matchedCountries[idx % matchedCountries.length];
    const tpl = COUNTRY_TEMPLATES[country];
    const variantIdx = (seed + idx) % 2;
    const anchor = anchorPool[idx % anchorPool.length];
    const anchorDisplay =
      formatPersonDisplayName(anchor) || (locale === "ru" ? "Ваша ветка" : locale === "uk" ? "Ваша гілка" : "Your branch");
    const surname = pickBestSurname(anchor, surnamesForAnalysis);
    const relativeFirst = tpl.sampleFirstNames[variantIdx];
    const relativeName = `${relativeFirst} ${surname}`;
    const city = tpl.cities[variantIdx];
    const era = tpl.eras[variantIdx];
    const archiveSource = tpl.archives[variantIdx];

    const summary: Record<Locale, string> = {
      en: `Civil and parish entries from ${era} list the ${surname} family in ${city.en}, showing close alignment with ${anchorDisplay} in your roots tree.`,
      ru: `Архивные записи за ${era} гг. фиксируют носителей фамилии ${surname} в локации «${city.ru}» с пересечением по линии предка: ${anchorDisplay}.`,
      uk: `Архівні записи за ${era} рр. фіксують носіїв прізвища ${surname} у локації «${city.uk}» зі збігом за лінією предка: ${anchorDisplay}.`,
    };

    matches.push({
      id: `match-${country}-${idx}`,
      country,
      city,
      era,
      relativeName,
      maskedName: maskName(relativeName),
      relationLabel: tpl.relationLabels[variantIdx],
      linkedAncestorName: anchorDisplay,
      archiveSource,
      summary,
      citizenshipHint: tpl.citizenshipHint,
    });
  }

  const maxGen = filledPeople.reduce(
    (max, p) => Math.max(max, p.generation),
    0
  );

  return {
    matchedCountries,
    totalRelatives: matches.length + (seed % 3),
    totalRecords: matches.length * 2 + 1 + (seed % 4),
    enteredPeopleCount: Math.max(1, filledPeople.length),
    generationsFilled: maxGen + 1,
    surnamesAnalyzed: surnamesForAnalysis.slice(0, 6),
    matches,
  };
}
