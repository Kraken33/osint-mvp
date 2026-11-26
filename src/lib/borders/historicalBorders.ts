import booleanPointInPolygon from "@turf/boolean-point-in-polygon";
import { point } from "@turf/helpers";
import type { Feature, FeatureCollection, Polygon } from "geojson";
import type { HistoricalBorderMatch } from "@/lib/types";

type BorderMeta = HistoricalBorderMatch;

const BORDER_DEFINITIONS: {
  meta: BorderMeta;
  coordinates: [number, number][][];
}[] = [
  {
    meta: {
      id: "RO_1918_1940",
      country: "RO",
      isPrimaryCitizenshipBorder: true,
      era: "1918–1940",
      color: "#f59e0b",
      name: {
        en: "Kingdom of Romania (Bessarabia & Bukovina, 1918–1940)",
        ru: "Королевство Румыния (Бессарабия и Буковина, 1918–1940)",
        uk: "Королівство Румунія (Бессарабія та Буковина, 1918–1940)",
      },
      note: {
        en: "Territories administered by Romania between 1918–1940 (Moldova, Chernivtsi, Southern Odesa/Budjak) qualify descendants up to 3rd degree under Article 11.",
        ru: "Территории Румынии в 1918–1940 гг. (Молдова, Черновицкая обл., юг Одесской обл. / Буджак) дают право на репатриацию по ст. 11 до 3-го колена.",
        uk: "Території Румунії у 1918–1940 рр. (Молдова, Чернівецька обл., південь Одеської обл. / Буджак) дають право на репатріацію за ст. 11 до 3-го коліна.",
      },
    },
    coordinates: [
      [
        [24.9, 48.65],
        [26.3, 48.72],
        [27.7, 48.55],
        [29.1, 48.15],
        [30.2, 46.55],
        [30.55, 46.05],
        [29.75, 45.2],
        [28.6, 45.15],
        [28.1, 45.45],
        [28.05, 46.5],
        [27.5, 47.2],
        [26.5, 47.9],
        [25.2, 47.6],
        [24.7, 48.05],
        [24.9, 48.65],
      ],
    ],
  },
  {
    meta: {
      id: "PL_1920_1939",
      country: "PL",
      isPrimaryCitizenshipBorder: true,
      era: "1920–1939",
      color: "#ef4444",
      name: {
        en: "Second Polish Republic (Interwar Borders, 1920–1939)",
        ru: "Вторая Речь Посполитая (Польша 1920–1939 гг.)",
        uk: "Друга Річ Посполита (Польща 1920–1939 рр.)",
      },
      note: {
        en: "Includes interwar Poland plus Western Ukraine (Lviv, Ternopil, Ivano-Frankivsk, Volyn, Rivne), Western Belarus (Brest, Grodno), and Vilnius.",
        ru: "Включает Польшу, Западную Украину (Львов, Тернополь, Волынь, Ровно), Западную Беларусь (Брест, Гродно) и Вильнюс — база для гражданства или Karta Polaka.",
        uk: "Включає Польщу, Західну Україну (Львів, Тернопіль, Волинь, Рівне), Західну Білорусь (Брест, Гродно) та Вільнюс — підстава для громадянства або Karta Polaka.",
      },
    },
    coordinates: [
      [
        [14.2, 53.9],
        [18.5, 54.85],
        [20.2, 53.4],
        [23.2, 54.1],
        [25.6, 54.9],
        [27.6, 55.6],
        [28.2, 54.4],
        [27.2, 52.8],
        [27.1, 51.4],
        [26.6, 50.2],
        [26.3, 48.72],
        [24.9, 48.65],
        [22.9, 48.95],
        [20.5, 49.3],
        [18.8, 49.6],
        [17.2, 50.3],
        [15.8, 51.8],
        [14.2, 53.9],
      ],
    ],
  },
  {
    meta: {
      id: "DE_1918_1945",
      country: "DE",
      isPrimaryCitizenshipBorder: true,
      era: "1918–1945",
      color: "#06b6d4",
      name: {
        en: "German Reich / East Prussia & Silesia (pre-1945)",
        ru: "Германия / Восточная Пруссия и Силезия (до 1945 г.)",
        uk: "Німеччина / Східна Пруссія та Сілезія (до 1945 р.)",
      },
      note: {
        en: "Covers modern Germany plus pre-1945 East Prussia (Kaliningrad/Klaipėda), Pomerania, and Silesia (relevant for Art. 116 GG, § 15 StAG, and § 5 StAG).",
        ru: "Включает Германию и территории до 1945 г. — Восточную Пруссию (Калининград), Померанию и Силезию (актуально для Art. 116 GG, § 15 и § 5 StAG).",
        uk: "Включає Німеччину та території до 1945 р. — Східну Пруссію (Калінінград), Померанію та Сілезію (актуально для Art. 116 GG, § 15 і § 5 StAG).",
      },
    },
    coordinates: [
      [
        [6.0, 51.5],
        [8.5, 55.0],
        [14.4, 54.0],
        [19.0, 54.45],
        [21.6, 55.8],
        [22.8, 54.4],
        [21.2, 53.4],
        [18.5, 53.0],
        [17.8, 50.2],
        [14.8, 50.8],
        [12.2, 49.0],
        [10.0, 47.4],
        [7.5, 47.6],
        [6.0, 51.5],
      ],
    ],
  },
  {
    meta: {
      id: "HU_KINGDOM",
      country: "HU",
      isPrimaryCitizenshipBorder: true,
      era: "pre-1920 / 1938–1944",
      color: "#22c55e",
      name: {
        en: "Historical Hungary & Transcarpathia (Zakarpattia)",
        ru: "Историческая Венгрия и Закарпатье (Подкарпатская Русь)",
        uk: "Історична Угорщина та Закарпаття (Підкарпатська Русь)",
      },
      note: {
        en: "Ancestors born in Hungary or historical territories like Transcarpathia (Uzhhorod, Mukachevo, Berehove) unlock Simplified Naturalization (with Hungarian interview).",
        ru: "Предки из Венгрии или Закарпатья (Ужгород, Мукачево, Берегово) дают право на упрощённую натурализацию в Венгрии (при знании языка на базовом уровне).",
        uk: "Предки з Угорщини або Закарпаття (Ужгород, Мукачево, Берегове) дають право на спрощену натуралізацію в Угорщині (за умови базового володіння мовою).",
      },
    },
    coordinates: [
      [
        [16.1, 47.8],
        [18.8, 48.5],
        [22.1, 48.95],
        [24.4, 48.1],
        [24.6, 47.5],
        [22.9, 46.2],
        [20.2, 45.8],
        [17.0, 46.1],
        [16.1, 47.8],
      ],
    ],
  },
  {
    meta: {
      id: "LT_1918_1940",
      country: "LT",
      isPrimaryCitizenshipBorder: true,
      era: "1918–1940",
      color: "#eab308",
      name: {
        en: "Republic of Lithuania (1918–1940)",
        ru: "Литовская Республика (1918–1940)",
        uk: "Литовська Республіка (1918–1940)",
      },
      note: {
        en: "Ancestors who held Lithuanian citizenship between 1918–1940 and emigrated/were deported before 1990 qualify descendants for dual citizenship restoration.",
        ru: "Предки — граждане Литвы (1918–1940), уехавшие или депортированные до 11.03.1990, дают право на восстановление двойного гражданства.",
        uk: "Предки — громадяни Литви (1918–1940), які виїхали або були депортовані до 11.03.1990, дають право на відновлення подвійного громадянства.",
      },
    },
    coordinates: [
      [
        [21.0, 56.05],
        [25.2, 56.4],
        [26.7, 55.6],
        [25.6, 54.4],
        [23.2, 54.0],
        [21.1, 55.2],
        [21.0, 56.05],
      ],
    ],
  },
  {
    meta: {
      id: "LV_1918_1940",
      country: "LV",
      isPrimaryCitizenshipBorder: true,
      era: "1918–1940",
      color: "#a855f7",
      name: {
        en: "Republic of Latvia (1918–1940)",
        ru: "Латвийская Республика (1918–1940)",
        uk: "Латвійська Республіка (1918–1940)",
      },
      note: {
        en: "Descendants of citizens of Latvia as of June 17, 1940 may qualify for citizenship restoration or exile-descendant dual citizenship.",
        ru: "Потомки граждан Латвии на 17 июня 1940 г. могут претендовать на восстановление гражданства.",
        uk: "Нащадки громадян Латвії станом на 17 червня 1940 р. можуть претендувати на відновлення громадянства.",
      },
    },
    coordinates: [
      [
        [20.9, 57.6],
        [25.2, 58.05],
        [28.2, 57.4],
        [27.7, 55.8],
        [24.0, 56.3],
        [21.0, 56.1],
        [20.9, 57.6],
      ],
    ],
  },
  {
    meta: {
      id: "VOLGA_GERMAN_REGION",
      country: "DE",
      isPrimaryCitizenshipBorder: false,
      era: "1918–1941",
      color: "#38bdf8",
      name: {
        en: "Volga German ASSR & Deportation Belt",
        ru: "АССР Немцев Поволжья (Саратов / Энгельс)",
        uk: "АРСР Німців Поволжя (Саратов / Енгельс)",
      },
      note: {
        en: "Historical heartland of Volga Germans before 1941 deportation — strong contextual signal for Germany's Spätaussiedler (BVFG § 4) if ethnic German lineage exists.",
        ru: "Исторический регион поволжских немцев до депортации 1941 г. — важный маркер для программы поздних переселенцев Германии (BVFG § 4).",
        uk: "Історичний регіон поволзьких німців до депортації 1941 р. — важливий маркер для програми пізніх переселенців Німеччини (BVFG § 4).",
      },
    },
    coordinates: [
      [
        [44.5, 52.3],
        [48.2, 52.3],
        [48.2, 50.1],
        [44.5, 50.1],
        [44.5, 52.3],
      ],
    ],
  },
  {
    meta: {
      id: "PALE_SETTLEMENT",
      country: "IL",
      isPrimaryCitizenshipBorder: false,
      era: "1791–1917",
      color: "#60a5fa",
      name: {
        en: "Historical Pale of Settlement Region",
        ru: "Историческая черта оседлости (1791–1917)",
        uk: "Історична смуга осілості (1791–1917)",
      },
      note: {
        en: "Major pre-revolutionary Jewish communities lived across Ukraine, Belarus, Moldova, Lithuania, and Poland — helpful context for Law of Return & JewishGen archive searches.",
        ru: "Регион крупнейших еврейских общин (Украина, Беларусь, Молдова, Литва) — полезный ориентир для поиска по архивам и Закона о возвращении в Израиль.",
        uk: "Регіон найбільших єврейських громад (Україна, Білорусь, Молдова, Литва) — корисний орієнтир для архівного пошуку та Закону про повернення в Ізраїль.",
      },
    },
    coordinates: [
      [
        [23.0, 56.2],
        [31.5, 55.6],
        [33.8, 52.5],
        [36.5, 49.8],
        [36.8, 46.5],
        [30.9, 46.1],
        [28.5, 45.2],
        [25.0, 48.2],
        [23.0, 51.5],
        [23.0, 56.2],
      ],
    ],
  },
];

export function getHistoricalBordersGeoJson(): FeatureCollection<Polygon> {
  const features: Feature<Polygon>[] = BORDER_DEFINITIONS.map((def) => ({
    type: "Feature",
    properties: {
      id: def.meta.id,
      country: def.meta.country,
      era: def.meta.era,
      color: def.meta.color,
      isPrimaryCitizenshipBorder: def.meta.isPrimaryCitizenshipBorder,
      nameEn: def.meta.name.en,
      nameRu: def.meta.name.ru,
      nameUk: def.meta.name.uk,
    },
    geometry: {
      type: "Polygon",
      coordinates: def.coordinates,
    },
  }));

  return {
    type: "FeatureCollection",
    features,
  };
}

export function matchHistoricalBorders(
  lat: number,
  lon: number,
  birthYear?: number
): HistoricalBorderMatch[] {
  const pt = point([lon, lat]);
  const matches: HistoricalBorderMatch[] = [];

  for (const def of BORDER_DEFINITIONS) {
    const poly: Feature<Polygon> = {
      type: "Feature",
      properties: {},
      geometry: {
        type: "Polygon",
        coordinates: def.coordinates,
      },
    };
    if (booleanPointInPolygon(pt, poly)) {
      // If user explicitly gave a late birthYear (> 1965), still show interwar border only if plausible for parents/grandparents
      if (def.meta.id === "PALE_SETTLEMENT" && birthYear && birthYear > 1955) {
        // Keep Pale as informational context even for later generations, since grandparents/great-grandparents lived there
        matches.push(def.meta);
      } else {
        matches.push(def.meta);
      }
    }
  }

  return matches;
}
