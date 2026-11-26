import { NextResponse } from "next/server";
import { analyzeSurnames } from "@/lib/onomastics/surnameSignals";
import { searchOpenListCandidates } from "@/lib/osint/openlist";
import { searchWikiTreeCandidates } from "@/lib/osint/wikitree";
import { generateSurnameVariants } from "@/lib/translit/variants";
import type {
  CountryCode,
  LookupRequest,
  LookupResponse,
  SuggestedRegion,
} from "@/lib/types";

const REGION_CATALOG: SuggestedRegion[] = [
  {
    id: "chernivtsi",
    cityQuery: "Черновцы",
    label: {
      en: "Chernivtsi / Bukovina",
      ru: "Черновцы / Буковина",
      uk: "Чернівці / Буковина",
    },
    eraHint: "Romania 1918–1940",
    country: "RO",
  },
  {
    id: "odesa",
    cityQuery: "Одесса",
    label: {
      en: "Odesa / Pale of Settlement",
      ru: "Одесса / Причерноморье",
      uk: "Одеса / Причорномор'я",
    },
    eraHint: "Jewish / German / Bulgarian",
    country: "IL",
  },
  {
    id: "lviv",
    cityQuery: "Львов",
    label: {
      en: "Lviv / Galicia",
      ru: "Львов / Галиция",
      uk: "Львів / Галичина",
    },
    eraHint: "Poland 1920–1939",
    country: "PL",
  },
  {
    id: "engels",
    cityQuery: "Энгельс",
    label: {
      en: "Engels / Saratov (Volga)",
      ru: "Энгельс / Саратов (Поволжье)",
      uk: "Енгельс / Саратов (Поволжя)",
    },
    eraHint: "Volga German ASSR",
    country: "DE",
  },
  {
    id: "kaliningrad",
    cityQuery: "Калининград",
    label: {
      en: "Kaliningrad / Königsberg",
      ru: "Калининград / Кёнигсберг",
      uk: "Калінінград / Кенігсберг",
    },
    eraHint: "East Prussia pre-1945",
    country: "DE",
  },
  {
    id: "uzhhorod",
    cityQuery: "Ужгород",
    label: {
      en: "Uzhhorod / Transcarpathia",
      ru: "Ужгород / Закарпатье",
      uk: "Ужгород / Закарпаття",
    },
    eraHint: "Kingdom of Hungary",
    country: "HU",
  },
  {
    id: "chisinau",
    cityQuery: "Кишинёв",
    label: {
      en: "Chișinău / Bessarabia",
      ru: "Кишинёв / Бессарабия",
      uk: "Кишинів / Бессарабія",
    },
    eraHint: "Romania 1918–1940",
    country: "RO",
  },
  {
    id: "vilnius",
    cityQuery: "Вильнюс",
    label: {
      en: "Vilnius / Lithuania",
      ru: "Вильнюс / Литва",
      uk: "Вільнюс / Литва",
    },
    eraHint: "LT / PL 1918–1940",
    country: "LT",
  },
];

function rankRegions(priorityCountries: Set<CountryCode>): SuggestedRegion[] {
  return [...REGION_CATALOG]
    .sort((a, b) => {
      const aHit = priorityCountries.has(a.country) ? 1 : 0;
      const bHit = priorityCountries.has(b.country) ? 1 : 0;
      return bHit - aHit;
    })
    .slice(0, 6);
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<LookupRequest>;
    const firstName =
      typeof body.firstName === "string" ? body.firstName.trim() : "";
    const lastName =
      typeof body.lastName === "string" ? body.lastName.trim() : "";
    const maidenSurname =
      typeof body.maidenSurname === "string" ? body.maidenSurname.trim() : "";

    if (!lastName) {
      return NextResponse.json(
        { error: "Last name (surname) is required." },
        { status: 400 }
      );
    }

    const surnames = [lastName, ...(maidenSurname ? [maidenSurname] : [])];
    const variantGroups = surnames.map(generateSurnameVariants);
    const variantCount = variantGroups.reduce(
      (acc, g) => acc + g.variants.length,
      0
    );
    const surnameSignals = analyzeSurnames(surnames);

    const [openListCandidates, wikiTreeCandidates] = await Promise.all([
      searchOpenListCandidates(
        firstName,
        lastName,
        maidenSurname ? [maidenSurname] : []
      ),
      searchWikiTreeCandidates(firstName, lastName),
    ]);

    // Merge and rank exact_name matches first
    const combined = [...openListCandidates, ...wikiTreeCandidates].sort(
      (a, b) => {
        if (a.matchType !== b.matchType) {
          return a.matchType === "exact_name" ? -1 : 1;
        }
        return a.source === "OpenList" ? -1 : 1;
      }
    );

    const priorityCountries = new Set<CountryCode>();
    for (const s of surnameSignals) {
      for (const c of s.countries) priorityCountries.add(c);
    }
    for (const c of combined) {
      for (const country of c.detectedCountries) priorityCountries.add(country);
    }

    const response: LookupResponse = {
      query: {
        firstName,
        lastName,
        ...(maidenSurname ? { maidenSurname } : {}),
      },
      candidates: combined.slice(0, 12),
      hasMultipleMatches: combined.length > 1,
      suggestedRegions: rankRegions(priorityCountries),
      surnameSignals,
      variantCount,
    };

    return NextResponse.json(response);
  } catch (err) {
    console.error("Lookup route error:", err);
    return NextResponse.json(
      { error: "Failed to run candidate lookup." },
      { status: 500 }
    );
  }
}
