import { analyzeSurnames } from "@/lib/onomastics/surnameSignals";
import { generateSurnameVariants } from "@/lib/translit/variants";
import type {
  CandidateProfile,
  CountryCode,
  OpenListRecord,
  OpenListSummary,
  SurnameVariantGroup,
} from "@/lib/types";

const openListCache = new Map<
  string,
  { value: OpenListSummary; expiresAt: number }
>();

const openListCandidateCache = new Map<
  string,
  { value: CandidateProfile[]; expiresAt: number }
>();

function detectCountriesFromTitle(title: string): CountryCode[] {
  const lower = title.toLowerCase();
  const countries = new Set<CountryCode>();

  const tokens = title
    .replace(/\(\d{4}\)/g, "")
    .split(/[\s\-]+/)
    .filter((t) => t.length >= 3);
  for (const sig of analyzeSurnames(tokens)) {
    for (const c of sig.countries) {
      countries.add(c);
    }
  }

  if (
    /амалия|готлиб|генрих|адольф|фридрих|карл|вильгельм|иоганн|эдуард|бауман|боссерт|вебер|гардт|август/i.test(
      lower
    )
  ) {
    countries.add("DE");
  }
  if (
    /вульф|абрам|моисей|израиль|исаак|соломон|давид|хаим|лейб|мордух|шимон|розалия|сарра|гирш|арон|евсеевич/i.test(
      lower
    )
  ) {
    countries.add("IL");
    countries.add("DE");
  }
  if (
    /казимир|станислав|владислав|ядвига|бронислав|мечислав|тадеуш/i.test(lower)
  ) {
    countries.add("PL");
  }

  return Array.from(countries);
}

function extractBirthYearFromTitle(title: string): number | undefined {
  const m = title.match(/\((\d{4})\)/);
  if (!m) return undefined;
  const yr = Number.parseInt(m[1], 10);
  return Number.isFinite(yr) ? yr : undefined;
}

function extractPatronymic(title: string): string | undefined {
  const clean = title.replace(/\(\d{4}\)/g, "").trim();
  const parts = clean.split(/\s+/);
  if (parts.length >= 3) {
    return parts[2];
  }
  return undefined;
}

async function queryAllPagesRaw(
  prefix: string,
  limit = 10
): Promise<Array<{ pageid: number; title: string }>> {
  if (!prefix || prefix.trim().length < 2) return [];
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);

  try {
    const listUrl = `https://ru.openlist.wiki/api.php?action=query&list=allpages&apprefix=${encodeURIComponent(
      prefix
    )}&aplimit=${limit}&format=json`;

    const listRes = await fetch(listUrl, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!listRes.ok) return [];
    const listJson = (await listRes.json()) as {
      query?: { allpages?: Array<{ pageid: number; title: string }> };
    };
    return listJson.query?.allpages ?? [];
  } catch {
    clearTimeout(timer);
    return [];
  }
}

async function fetchOpenListPrefix(
  cyrillicSurname: string
): Promise<OpenListRecord[]> {
  if (!cyrillicSurname) return [];

  // Prefer "<surname> " (individual entries) first; fallback to "<surname>" (also captures hyphenated lines)
  const pages = await queryAllPagesRaw(`${cyrillicSurname} `, 8);
  if (pages.length < 3) {
    const broad = await queryAllPagesRaw(cyrillicSurname, 10);
    const seen = new Set(pages.map((p) => p.pageid));
    for (const p of broad) {
      if (!seen.has(p.pageid)) {
        pages.push(p);
        seen.add(p.pageid);
      }
    }
  }

  const filtered = pages.filter(
    (p) =>
      p.title.toLowerCase() !== cyrillicSurname.toLowerCase() &&
      p.title.trim() !== `${cyrillicSurname} -` &&
      p.title.length > cyrillicSurname.length + 2
  );

  return filtered.slice(0, 6).map((p) => {
    const birthYear = extractBirthYearFromTitle(p.title);
    const detectedCountries = detectCountriesFromTitle(p.title);
    return {
      pageId: p.pageid,
      title: p.title,
      birthDate: birthYear ? String(birthYear) : undefined,
      detectedCountries,
      url: `https://ru.openlist.wiki/${encodeURIComponent(
        p.title.replace(/ /g, "_")
      )}`,
    };
  });
}

export async function searchOpenList(
  variantGroups: SurnameVariantGroup[]
): Promise<OpenListSummary> {
  const prefixes = Array.from(
    new Set(variantGroups.map((g) => g.cyrillic).filter((c) => c.length >= 2))
  ).slice(0, 2);

  if (prefixes.length === 0) {
    return {
      totalFound: 0,
      ethnicityMentions: 0,
      detectedCountries: [],
      records: [],
    };
  }

  const cacheKey = prefixes.join("|").toLowerCase();
  const cached = openListCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  const results = await Promise.all(
    prefixes.map((p) => fetchOpenListPrefix(p))
  );
  const flat = results.flat();

  const uniqueMap = new Map<number, OpenListRecord>();
  for (const rec of flat) {
    if (!uniqueMap.has(rec.pageId)) uniqueMap.set(rec.pageId, rec);
  }
  const records = Array.from(uniqueMap.values()).slice(0, 8);

  const countrySet = new Set<CountryCode>();
  let ethnicityMentions = 0;

  for (const r of records) {
    if (r.nationality || r.detectedCountries.length > 0) {
      ethnicityMentions += 1;
    }
    for (const c of r.detectedCountries) {
      countrySet.add(c);
    }
  }

  const summary: OpenListSummary = {
    totalFound: records.length,
    ethnicityMentions,
    detectedCountries: Array.from(countrySet),
    records,
  };

  openListCache.set(cacheKey, {
    value: summary,
    expiresAt: Date.now() + 1000 * 60 * 30,
  });

  return summary;
}

export async function searchOpenListCandidates(
  firstName: string,
  lastName: string,
  extraSurnames: string[] = []
): Promise<CandidateProfile[]> {
  const cleanLast = lastName.trim();
  const cleanFirst = firstName.trim();
  if (!cleanLast) return [];

  const cacheKey = `${cleanLast}|${cleanFirst}|${extraSurnames.join(",")}`.toLowerCase();
  const cached = openListCandidateCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  const lastCyr = generateSurnameVariants(cleanLast).cyrillic;
  const firstCyr = cleanFirst
    ? generateSurnameVariants(cleanFirst).cyrillic
    : "";

  const candidates: CandidateProfile[] = [];
  const seenIds = new Set<number>();

  const pushPages = (
    pages: Array<{ pageid: number; title: string }>,
    matchType: CandidateProfile["matchType"]
  ) => {
    for (const p of pages) {
      if (seenIds.has(p.pageid)) continue;
      if (
        p.title.toLowerCase() === lastCyr.toLowerCase() ||
        p.title.trim() === `${lastCyr} -` ||
        p.title.length <= lastCyr.length + 2
      ) {
        continue;
      }
      seenIds.add(p.pageid);
      const birthYear = extractBirthYearFromTitle(p.title);
      candidates.push({
        id: `openlist-${p.pageid}`,
        fullName: p.title.replace(/\s*\(\d{4}\)\s*$/, "").trim(),
        patronymic: extractPatronymic(p.title),
        birthYear,
        source: "OpenList",
        matchType,
        detectedCountries: detectCountriesFromTitle(p.title),
        url: `https://ru.openlist.wiki/${encodeURIComponent(
          p.title.replace(/ /g, "_")
        )}`,
      });
    }
  };

  // 1. Exact first+last name prefix search (e.g. "Шнайдер Абрам" or "Ковальчук И")
  if (firstCyr.length >= 1) {
    const exactPrefix = `${lastCyr} ${firstCyr}`;
    let exactPages = await queryAllPagesRaw(exactPrefix, 8);
    if (exactPages.length === 0 && firstCyr.length >= 2) {
      // Try first letter initial in case of spelling differences (e.g. Мария vs Марья)
      exactPages = await queryAllPagesRaw(`${lastCyr} ${firstCyr.charAt(0)}`, 8);
    }
    pushPages(exactPages, "exact_name");
  }

  // 2. Broad surname branch hits if < 4 exact hits
  if (candidates.length < 4) {
    const branchPages = await queryAllPagesRaw(`${lastCyr} `, 8);
    pushPages(branchPages, "surname_branch");
  }

  // 3. Optional maiden surname branch hits
  for (const extra of extraSurnames.slice(0, 1)) {
    const extraCyr = generateSurnameVariants(extra).cyrillic;
    if (extraCyr && extraCyr !== lastCyr) {
      const extraPages = await queryAllPagesRaw(`${extraCyr} `, 4);
      pushPages(extraPages, "surname_branch");
    }
  }

  const trimmed = candidates.slice(0, 10);
  openListCandidateCache.set(cacheKey, {
    value: trimmed,
    expiresAt: Date.now() + 1000 * 60 * 30,
  });

  return trimmed;
}
