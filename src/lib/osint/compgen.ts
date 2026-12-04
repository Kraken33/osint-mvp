import { reportApiFailure } from "@/lib/monitoring/errorTracker";
import {
  sanitizeSearchTerm,
  setBoundedMapEntry,
} from "@/lib/security/requestValidation";
import type { CountryCode, SurnameVariantGroup } from "@/lib/types";

export interface CompGenRecord {
  id: string;
  databaseName: string;
  fullName: string;
  details?: string;
  birthYear?: string;
  location?: string;
  url: string;
  detectedCountries: CountryCode[];
}

export interface CompGenSearchSummary {
  totalFound: number;
  isEstimatePlus: boolean;
  records: CompGenRecord[];
}

const compGenCache = new Map<
  string,
  { value: CompGenSearchSummary; expiresAt: number }
>();
const MAX_COMPGEN_CACHE = 250;

// db=1: GEDBAS (German genealogy trees), db=6: DES (WWI Verlustlisten & digitized vital indexes)
const COMPGEN_DB_IDS = [1, 6] as const;

function decodeXmlEntities(raw: string): string {
  return raw
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, num) => {
      const code = Number.parseInt(num, 10);
      return Number.isFinite(code) ? String.fromCharCode(code) : "";
    })
    .replace(/\s+/g, " ")
    .trim();
}

function extractXmlTag(chunk: string, tag: string): string {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i");
  const m = chunk.match(re);
  return m?.[1] ? decodeXmlEntities(m[1]) : "";
}

function inferCompGenCountries(text: string): CountryCode[] {
  const lower = text.toLowerCase();
  const countries = new Set<CountryCode>(["DE"]);
  if (
    /posen|schlesien|westpreu|ostpreu|danzig|bromberg|thorn|krakau|galiz|lemberg|lodz|warschau|breslau/i.test(
      lower
    )
  ) {
    countries.add("PL");
  }
  if (/bessarab|bukowin|czernow|siebenbürg|banat|rumän/i.test(lower)) {
    countries.add("RO");
  }
  if (/kurland|livland|riga|mitau|libau/i.test(lower)) {
    countries.add("LV");
  }
  if (/memel|kowno|wilna|litau/i.test(lower)) {
    countries.add("LT");
  }
  return Array.from(countries);
}

async function queryCompGenDb(
  dbId: number,
  latinSurname: string
): Promise<{
  databaseName: string;
  hasMore: boolean;
  records: CompGenRecord[];
}> {
  const clean = sanitizeSearchTerm(latinSurname, 50);
  if (!clean || clean.length < 2) {
    return { databaseName: "CompGen", hasMore: false, records: [] };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);

  try {
    const url = `https://meta.genealogy.net/proxy?db=${dbId}&lastname=${encodeURIComponent(
      clean
    )}&placename=&placeid=`;
    const res = await fetch(url, {
      headers: {
        Accept: "*/*",
        "User-Agent": "RootsRadarBot/1.0 (+https://rootsradar.cc)",
      },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      return { databaseName: "CompGen", hasMore: false, records: [] };
    }

    const xml = await res.text();
    const dbName = extractXmlTag(xml, "name") || `CompGen DB ${dbId}`;
    const hasMore = /<more>\s*true\s*<\/more>/i.test(xml);
    const entryMatches = xml.match(/<entry>[\s\S]*?<\/entry>/gi) ?? [];

    const records: CompGenRecord[] = [];
    for (let i = 0; i < entryMatches.length; i++) {
      const chunk = entryMatches[i];
      const last = extractXmlTag(chunk, "lastname");
      const first = extractXmlTag(chunk, "firstname");
      const details = extractXmlTag(chunk, "details");
      const entryUrl =
        extractXmlTag(chunk, "url") ||
        `https://meta.genealogy.net/search?lastname=${encodeURIComponent(clean)}`;

      const fullName = [first, last].filter(Boolean).join(" ").trim();
      if (!fullName) continue;

      const yearMatch = details.match(/\b(1[789]\d{2}|19\d{2})\b/);
      const birthYear = yearMatch?.[1];
      const location = details
        .replace(/[*+†]\s*\d{4}/g, "")
        .replace(/\b\d{1,2}\.\d{1,2}\.\d{4}\b/g, "")
        .replace(/\s+/g, " ")
        .trim();

      records.push({
        id: `compgen-${dbId}-${i}-${fullName.toLowerCase().replace(/\s+/g, "-")}`,
        databaseName: dbName,
        fullName,
        details: details || undefined,
        birthYear,
        location: location.length >= 2 ? location.slice(0, 120) : undefined,
        url: entryUrl,
        detectedCountries: inferCompGenCountries(`${details} ${fullName}`),
      });
    }

    return { databaseName: dbName, hasMore, records };
  } catch (err) {
    clearTimeout(timer);
    reportApiFailure({
      provider: "compgen",
      operation: `meta_db_${dbId}`,
      error: err,
      severity: "warning",
      throttleMs: 600_000,
    });
    return { databaseName: "CompGen", hasMore: false, records: [] };
  }
}

export async function queryCompGenBySurname(
  latinSurname: string
): Promise<CompGenSearchSummary> {
  const clean = sanitizeSearchTerm(latinSurname, 50);
  if (!clean || clean.length < 2) {
    return { totalFound: 0, isEstimatePlus: false, records: [] };
  }

  const cacheKey = clean.toLowerCase();
  const cached = compGenCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  const batches = await Promise.all(
    COMPGEN_DB_IDS.map((dbId) => queryCompGenDb(dbId, clean))
  );

  const merged: CompGenRecord[] = [];
  const seen = new Set<string>();
  let hasMore = false;
  for (const batch of batches) {
    if (batch.hasMore) hasMore = true;
    for (const rec of batch.records) {
      const key = `${rec.url}|${rec.fullName}`.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(rec);
    }
  }

  const summary: CompGenSearchSummary = {
    totalFound: merged.length,
    isEstimatePlus: hasMore,
    records: merged,
  };

  setBoundedMapEntry(
    compGenCache,
    cacheKey,
    {
      value: summary,
      expiresAt: Date.now() + 1000 * 60 * 30,
    },
    MAX_COMPGEN_CACHE
  );

  return summary;
}

export async function searchCompGen(
  variantGroups: SurnameVariantGroup[],
  maxSurnames = 2
): Promise<CompGenSearchSummary> {
  const latinQueries = Array.from(
    new Set(
      variantGroups
        .map((g) => g.latinPrimary.trim())
        .filter((v) => v.length >= 2)
    )
  ).slice(0, maxSurnames);

  if (latinQueries.length === 0) {
    return { totalFound: 0, isEstimatePlus: false, records: [] };
  }

  const batches = await Promise.all(
    latinQueries.map((q) => queryCompGenBySurname(q))
  );

  const merged: CompGenRecord[] = [];
  const seen = new Set<string>();
  let totalFound = 0;
  let isEstimatePlus = false;
  for (const b of batches) {
    totalFound += b.totalFound;
    if (b.isEstimatePlus) isEstimatePlus = true;
    for (const rec of b.records) {
      if (seen.has(rec.id)) continue;
      seen.add(rec.id);
      merged.push(rec);
    }
  }

  return {
    totalFound: Math.max(totalFound, merged.length),
    isEstimatePlus,
    records: merged.slice(0, 12),
  };
}
