import { reportApiFailure } from "@/lib/monitoring/errorTracker";
import { analyzeSurnames } from "@/lib/onomastics/surnameSignals";
import { setBoundedMapEntry } from "@/lib/security/requestValidation";
import { generateSurnameVariants } from "@/lib/translit/variants";
import type {
  CandidateProfile,
  SurnameVariantGroup,
  WikiTreeRecord,
} from "@/lib/types";

const wikiTreeCache = new Map<
  string,
  { value: { totalFound: number; records: WikiTreeRecord[] }; expiresAt: number }
>();

const wikiTreeCandidateCache = new Map<
  string,
  { value: CandidateProfile[]; expiresAt: number }
>();

interface RawWikiTreeMatch {
  Id?: number;
  Name?: string;
  ShortName?: string;
  BirthDate?: string;
  DeathDate?: string;
  BirthLocation?: string;
}

async function queryWikiTreeRaw(
  lastName: string,
  firstName?: string,
  start = 0,
  limit = 6
): Promise<{ total: number; matches: RawWikiTreeMatch[] }> {
  if (!lastName || lastName.length < 2) return { total: 0, matches: [] };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);

  try {
    const params = new URLSearchParams({
      action: "searchPerson",
      LastName: lastName,
      limit: String(Math.max(1, Math.min(20, Math.floor(limit)))),
      start: String(Math.max(0, Math.min(200, Math.floor(start)))),
    });
    if (firstName && firstName.length >= 2) {
      params.set("FirstName", firstName);
    }

    const url = `https://api.wikitree.com/api.php?${params.toString()}`;
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      reportApiFailure({
        provider: "wikitree",
        operation: "search_person",
        statusCode: res.status,
        severity: "warning",
        throttleMs: 120_000,
      });
      return { total: 0, matches: [] };
    }
    const data = (await res.json()) as Array<{
      total?: number;
      matches?: RawWikiTreeMatch[];
    }>;
    const matches = data?.[0]?.matches ?? [];
    const total =
      typeof data?.[0]?.total === "number" && Number.isFinite(data[0].total)
        ? data[0].total
        : matches.length;
    return { total, matches };
  } catch (err) {
    clearTimeout(timer);
    reportApiFailure({
      provider: "wikitree",
      operation: "search_person",
      error: err,
      severity: "warning",
      throttleMs: 120_000,
    });
    return { total: 0, matches: [] };
  }
}

export async function searchWikiTreeWithStats(
  variantGroups: SurnameVariantGroup[],
  start = 0,
  limit = 6
): Promise<{ totalFound: number; records: WikiTreeRecord[] }> {
  const latinTargets = Array.from(
    new Set(
      variantGroups.map((g) => g.latinPrimary).filter((v) => v.length >= 2)
    )
  ).slice(0, 2);

  if (latinTargets.length === 0) return { totalFound: 0, records: [] };

  const cacheKey = `${latinTargets.join("|").toLowerCase()}:${start}:${limit}`;
  const cached = wikiTreeCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  const results = await Promise.all(
    latinTargets.map((t) => queryWikiTreeRaw(t, undefined, start, limit))
  );

  const uniqueMap = new Map<string, WikiTreeRecord>();
  let totalFound = 0;
  for (const batch of results) {
    totalFound += batch.total;
    for (const m of batch.matches) {
      if (!m.Name || !m.ShortName) continue;
      if (!uniqueMap.has(m.Name)) {
        uniqueMap.set(m.Name, {
          id: m.Id ?? Math.floor(Math.random() * 1_000_000),
          wikiId: m.Name,
          shortName: m.ShortName,
          birthDate:
            m.BirthDate && m.BirthDate !== "0000-00-00"
              ? m.BirthDate
              : undefined,
          deathDate:
            m.DeathDate && m.DeathDate !== "0000-00-00"
              ? m.DeathDate
              : undefined,
          birthLocation: m.BirthLocation || undefined,
          url: `https://www.wikitree.com/wiki/${encodeURIComponent(m.Name)}`,
        });
      }
    }
  }

  const records = Array.from(uniqueMap.values()).slice(0, limit);
  const summary = {
    totalFound: Math.max(totalFound, records.length),
    records,
  };
  setBoundedMapEntry(
    wikiTreeCache,
    cacheKey,
    {
      value: summary,
      expiresAt: Date.now() + 1000 * 60 * 30,
    },
    400
  );

  return summary;
}

export async function searchWikiTree(
  variantGroups: SurnameVariantGroup[]
): Promise<WikiTreeRecord[]> {
  const res = await searchWikiTreeWithStats(variantGroups, 0, 6);
  return res.records;
}

function extractYear(birthDate?: string): number | undefined {
  if (!birthDate || birthDate === "0000-00-00") return undefined;
  const m = birthDate.match(/^(\d{4})/);
  if (!m) return undefined;
  const yr = Number.parseInt(m[1], 10);
  return yr > 0 ? yr : undefined;
}

export async function searchWikiTreeCandidates(
  firstName: string,
  lastName: string
): Promise<CandidateProfile[]> {
  const cleanLast = lastName.trim();
  const cleanFirst = firstName.trim();
  if (!cleanLast) return [];

  const cacheKey = `${cleanFirst}|${cleanLast}`.toLowerCase();
  const cached = wikiTreeCandidateCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  const latLast = generateSurnameVariants(cleanLast).latinPrimary;
  const latFirst = cleanFirst
    ? generateSurnameVariants(cleanFirst).latinPrimary
    : "";

  const candidates: CandidateProfile[] = [];
  const seen = new Set<string>();

  const surnameCountries = Array.from(
    new Set(analyzeSurnames([cleanLast]).flatMap((s) => s.countries))
  );

  const pushMatches = (
    matches: RawWikiTreeMatch[],
    matchType: CandidateProfile["matchType"]
  ) => {
    for (const m of matches) {
      if (!m.Name || !m.ShortName || seen.has(m.Name)) continue;
      seen.add(m.Name);
      candidates.push({
        id: `wikitree-${m.Name}`,
        fullName: m.ShortName,
        birthYear: extractYear(m.BirthDate),
        birthLocation: m.BirthLocation || undefined,
        source: "WikiTree",
        matchType,
        detectedCountries: surnameCountries,
        url: `https://www.wikitree.com/wiki/${encodeURIComponent(m.Name)}`,
      });
    }
  };

  if (latFirst.length >= 2) {
    const exact = await queryWikiTreeRaw(latLast, latFirst);
    pushMatches(exact.matches, "exact_name");
  }

  if (candidates.length < 3) {
    const broad = await queryWikiTreeRaw(latLast);
    pushMatches(broad.matches, "surname_branch");
  }

  const trimmed = candidates.slice(0, 6);
  setBoundedMapEntry(
    wikiTreeCandidateCache,
    cacheKey,
    {
      value: trimmed,
      expiresAt: Date.now() + 1000 * 60 * 30,
    },
    400
  );
  return trimmed;
}
