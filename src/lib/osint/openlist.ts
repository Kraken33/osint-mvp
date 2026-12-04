import { reportApiFailure } from "@/lib/monitoring/errorTracker";
import { analyzeSurnames } from "@/lib/onomastics/surnameSignals";
import { setBoundedMapEntry } from "@/lib/security/requestValidation";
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

function detectCountriesFromNationality(nationality?: string): CountryCode[] {
  if (!nationality) return [];
  const lower = nationality.toLowerCase();
  const countries = new Set<CountryCode>();

  if (/нем|deutsch|german|прусс|шваб|меннон/i.test(lower)) countries.add("DE");
  if (/евр|jew|иуде/i.test(lower)) {
    countries.add("IL");
    countries.add("DE");
  }
  if (/пол[ья]|polish/i.test(lower)) countries.add("PL");
  if (/румын|молдав|бессараб|буковин/i.test(lower)) countries.add("RO");
  if (/венг|мадьяр|hungar/i.test(lower)) countries.add("HU");
  if (/латыш|латв/i.test(lower)) countries.add("LV");
  if (/литов|литв/i.test(lower)) countries.add("LT");
  if (/болгар/i.test(lower)) countries.add("BG");
  if (/грек|греч/i.test(lower)) countries.add("GR");

  return Array.from(countries);
}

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

interface ParsedFormulary {
  birthDate?: string;
  birthPlace?: string;
  nationality?: string;
  residence?: string;
  sentence?: string;
  archiveRef?: string;
}

function cleanWikiValue(raw?: string): string | undefined {
  if (!raw) return undefined;
  const cleaned = raw
    .replace(/\[\[([^|\]]+\|)?([^\]]+)\]\]/g, "$2")
    .replace(/<[^>]+>/g, " ")
    .replace(/'''?/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned.length > 0 ? cleaned.slice(0, 180) : undefined;
}

function parseOpenListWikitext(wikitext: string): ParsedFormulary {
  const fields = new Map<string, string>();
  const lines = wikitext.split(/\r?\n/);

  for (const line of lines) {
    const m = line.match(/^\|\s*([^=]+?)\s*=\s*(.+)$/);
    if (m) {
      const key = m[1].trim().toLowerCase();
      const val = cleanWikiValue(m[2]);
      if (val && !fields.has(key)) {
        fields.set(key, val);
      }
    }
  }

  const birthDate = fields.get("дата рождения");
  const birthPlace =
    fields.get("место рождения") ||
    fields.get("место рождения (населенный пункт)");
  const nationality = fields.get("национальность");
  const residence =
    fields.get("место проживания") || fields.get("место отбывания 1");
  const charge = fields.get("обвинение 1");
  const verdict = fields.get("приговор 1");
  const sentence =
    verdict && charge
      ? `${verdict} (${charge})`
      : verdict || charge || undefined;
  const archiveRef =
    fields.get("архивное дело") || fields.get("источники данных");

  return {
    birthDate,
    birthPlace,
    nationality,
    residence,
    sentence,
    archiveRef,
  };
}

async function fetchOpenListPageDetails(
  pageIds: number[]
): Promise<Map<number, ParsedFormulary>> {
  const map = new Map<number, ParsedFormulary>();
  if (pageIds.length === 0) return map;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);

  try {
    const ids = pageIds.slice(0, 10).join("|");
    const url = `https://ru.openlist.wiki/api.php?action=query&pageids=${encodeURIComponent(
      ids
    )}&prop=revisions&rvprop=content&format=json`;
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      reportApiFailure({
        provider: "openlist",
        operation: "page_details",
        statusCode: res.status,
        severity: "warning",
        throttleMs: 120_000,
      });
      return map;
    }
    const data = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            pageid?: number;
            revisions?: Array<{ "*"?: string }>;
          }
        >;
      };
    };

    const pages = data.query?.pages ?? {};
    for (const page of Object.values(pages)) {
      const content = page.revisions?.[0]?.["*"];
      if (page.pageid && content) {
        map.set(page.pageid, parseOpenListWikitext(content));
      }
    }
  } catch (err) {
    clearTimeout(timer);
    reportApiFailure({
      provider: "openlist",
      operation: "page_details",
      error: err,
      severity: "warning",
      throttleMs: 120_000,
    });
  }

  return map;
}

async function queryAllPagesWithCount(
  prefix: string,
  limit = 10
): Promise<{
  pages: Array<{ pageid: number; title: string }>;
  hasMore: boolean;
}> {
  if (!prefix || prefix.trim().length < 2) {
    return { pages: [], hasMore: false };
  }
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

    if (!listRes.ok) {
      reportApiFailure({
        provider: "openlist",
        operation: "allpages",
        statusCode: listRes.status,
        severity: "warning",
        throttleMs: 120_000,
      });
      return { pages: [], hasMore: false };
    }
    const listJson = (await listRes.json()) as {
      continue?: { apcontinue?: string };
      query?: { allpages?: Array<{ pageid: number; title: string }> };
    };
    return {
      pages: listJson.query?.allpages ?? [],
      hasMore: Boolean(listJson.continue?.apcontinue),
    };
  } catch (err) {
    clearTimeout(timer);
    reportApiFailure({
      provider: "openlist",
      operation: "allpages",
      error: err,
      severity: "warning",
      throttleMs: 120_000,
    });
    return { pages: [], hasMore: false };
  }
}

async function queryAllPagesRaw(
  prefix: string,
  limit = 10
): Promise<Array<{ pageid: number; title: string }>> {
  const res = await queryAllPagesWithCount(prefix, limit);
  return res.pages;
}

const openListPagesListCache = new Map<
  string,
  {
    pages: Array<{ pageid: number; title: string }>;
    hasMore: boolean;
    expiresAt: number;
  }
>();

async function fetchOpenListAllPagesForSurname(
  cyrillicSurname: string
): Promise<{
  pages: Array<{ pageid: number; title: string }>;
  hasMore: boolean;
}> {
  const key = cyrillicSurname.trim().toLowerCase();
  const cached = openListPagesListCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return { pages: cached.pages, hasMore: cached.hasMore };
  }

  const initial = await queryAllPagesWithCount(`${cyrillicSurname} `, 500);
  const pages = [...initial.pages];
  let hasMore = initial.hasMore;
  if (pages.length < 2) {
    const broad = await queryAllPagesWithCount(cyrillicSurname, 200);
    const seen = new Set(pages.map((p) => p.pageid));
    for (const p of broad.pages) {
      if (!seen.has(p.pageid)) {
        pages.push(p);
        seen.add(p.pageid);
      }
    }
    hasMore = hasMore || broad.hasMore;
  }

  const filtered = pages.filter(
    (p) =>
      p.title.toLowerCase() !== cyrillicSurname.toLowerCase() &&
      p.title.trim() !== `${cyrillicSurname} -` &&
      p.title.length > cyrillicSurname.length + 2
  );

  setBoundedMapEntry(
    openListPagesListCache,
    key,
    {
      pages: filtered,
      hasMore,
      expiresAt: Date.now() + 1000 * 60 * 30,
    },
    300
  );

  return { pages: filtered, hasMore };
}

export async function queryOpenListBySurnamePage(
  cyrillicSurname: string,
  offset = 0,
  limit = 6
): Promise<{
  totalFound: number;
  isEstimatePlus: boolean;
  records: OpenListRecord[];
}> {
  if (!cyrillicSurname || cyrillicSurname.trim().length < 2) {
    return { totalFound: 0, isEstimatePlus: false, records: [] };
  }

  const { pages, hasMore } = await fetchOpenListAllPagesForSurname(
    cyrillicSurname.trim()
  );
  const safeOffset = Math.max(0, Math.floor(offset));
  const safeLimit = Math.max(1, Math.min(10, Math.floor(limit)));
  const slice = pages.slice(safeOffset, safeOffset + safeLimit);
  if (slice.length === 0) {
    return {
      totalFound: pages.length,
      isEstimatePlus: hasMore,
      records: [],
    };
  }

  const detailsMap = await fetchOpenListPageDetails(slice.map((p) => p.pageid));

  const records: OpenListRecord[] = slice.map((p) => {
    const details = detailsMap.get(p.pageid);
    const birthYear = extractBirthYearFromTitle(p.title);
    const countrySet = new Set<CountryCode>([
      ...detectCountriesFromTitle(p.title),
      ...detectCountriesFromNationality(details?.nationality),
      ...detectCountriesFromNationality(details?.sentence),
    ]);

    return {
      pageId: p.pageid,
      title: p.title,
      birthDate:
        details?.birthDate || (birthYear ? String(birthYear) : undefined),
      birthPlace: details?.birthPlace,
      nationality: details?.nationality,
      residence: details?.residence,
      sentence: details?.sentence,
      archiveRef: details?.archiveRef,
      detectedCountries: Array.from(countrySet),
      url: `https://ru.openlist.wiki/${encodeURIComponent(
        p.title.replace(/ /g, "_")
      )}`,
    };
  });

  return {
    totalFound: pages.length,
    isEstimatePlus: hasMore,
    records,
  };
}

async function fetchOpenListPrefix(
  cyrillicSurname: string,
  firstNamePrefix?: string
): Promise<{
  totalFound: number;
  isEstimatePlus: boolean;
  records: OpenListRecord[];
}> {
  if (!cyrillicSurname) {
    return { totalFound: 0, isEstimatePlus: false, records: [] };
  }

  if (firstNamePrefix && firstNamePrefix.length >= 2) {
    const exactPages = await queryAllPagesRaw(
      `${cyrillicSurname} ${firstNamePrefix}`,
      6
    );
    const broad = await fetchOpenListAllPagesForSurname(cyrillicSurname);
    const seen = new Set(exactPages.map((p) => p.pageid));
    const combined = [...exactPages];
    for (const p of broad.pages) {
      if (!seen.has(p.pageid)) {
        combined.push(p);
        seen.add(p.pageid);
      }
      if (combined.length >= 6) break;
    }
    const filtered = combined
      .filter(
        (p) =>
          p.title.toLowerCase() !== cyrillicSurname.toLowerCase() &&
          p.title.trim() !== `${cyrillicSurname} -` &&
          p.title.length > cyrillicSurname.length + 2
      )
      .slice(0, 6);
    const detailsMap = await fetchOpenListPageDetails(
      filtered.map((p) => p.pageid)
    );
    const records: OpenListRecord[] = filtered.map((p) => {
      const details = detailsMap.get(p.pageid);
      const birthYear = extractBirthYearFromTitle(p.title);
      const countrySet = new Set<CountryCode>([
        ...detectCountriesFromTitle(p.title),
        ...detectCountriesFromNationality(details?.nationality),
        ...detectCountriesFromNationality(details?.sentence),
      ]);
      return {
        pageId: p.pageid,
        title: p.title,
        birthDate:
          details?.birthDate || (birthYear ? String(birthYear) : undefined),
        birthPlace: details?.birthPlace,
        nationality: details?.nationality,
        residence: details?.residence,
        sentence: details?.sentence,
        archiveRef: details?.archiveRef,
        detectedCountries: Array.from(countrySet),
        url: `https://ru.openlist.wiki/${encodeURIComponent(
          p.title.replace(/ /g, "_")
        )}`,
      };
    });
    return {
      totalFound: Math.max(broad.pages.length, records.length),
      isEstimatePlus: broad.hasMore,
      records,
    };
  }

  return queryOpenListBySurnamePage(cyrillicSurname, 0, 6);
}

export async function searchOpenList(
  variantGroups: SurnameVariantGroup[],
  maxPrefixes = 3
): Promise<OpenListSummary> {
  const prefixes = Array.from(
    new Set(variantGroups.map((g) => g.cyrillic).filter((c) => c.length >= 2))
  ).slice(0, maxPrefixes);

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
  const flat = results.flatMap((r) => r.records);
  const totalFromPrefixes = results.reduce((acc, r) => acc + r.totalFound, 0);
  const isEstimatePlus = results.some((r) => r.isEstimatePlus);

  const uniqueMap = new Map<number, OpenListRecord>();
  for (const rec of flat) {
    if (!uniqueMap.has(rec.pageId)) uniqueMap.set(rec.pageId, rec);
  }

  // Prioritize records that have rich metadata (nationality, birthplace, or archiveRef)
  const records = Array.from(uniqueMap.values())
    .sort((a, b) => {
      const scoreA =
        (a.nationality ? 3 : 0) +
        (a.birthPlace ? 2 : 0) +
        (a.archiveRef ? 2 : 0) +
        (a.sentence ? 1 : 0);
      const scoreB =
        (b.nationality ? 3 : 0) +
        (b.birthPlace ? 2 : 0) +
        (b.archiveRef ? 2 : 0) +
        (b.sentence ? 1 : 0);
      return scoreB - scoreA;
    })
    .slice(0, 10);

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
    totalFound: Math.max(totalFromPrefixes, records.length),
    isEstimatePlus,
    ethnicityMentions,
    detectedCountries: Array.from(countrySet),
    records,
  };

  setBoundedMapEntry(
    openListCache,
    cacheKey,
    {
      value: summary,
      expiresAt: Date.now() + 1000 * 60 * 30,
    },
    400
  );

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

  if (firstCyr.length >= 1) {
    const exactPrefix = `${lastCyr} ${firstCyr}`;
    let exactPages = await queryAllPagesRaw(exactPrefix, 8);
    if (exactPages.length === 0 && firstCyr.length >= 2) {
      exactPages = await queryAllPagesRaw(`${lastCyr} ${firstCyr.charAt(0)}`, 8);
    }
    pushPages(exactPages, "exact_name");
  }

  if (candidates.length < 4) {
    const branchPages = await queryAllPagesRaw(`${lastCyr} `, 8);
    pushPages(branchPages, "surname_branch");
  }

  for (const extra of extraSurnames.slice(0, 1)) {
    const extraCyr = generateSurnameVariants(extra).cyrillic;
    if (extraCyr && extraCyr !== lastCyr) {
      const extraPages = await queryAllPagesRaw(`${extraCyr} `, 4);
      pushPages(extraPages, "surname_branch");
    }
  }

  const trimmed = candidates.slice(0, 10);
  setBoundedMapEntry(
    openListCandidateCache,
    cacheKey,
    {
      value: trimmed,
      expiresAt: Date.now() + 1000 * 60 * 30,
    },
    400
  );

  return trimmed;
}
