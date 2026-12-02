import { reportApiFailure } from "@/lib/monitoring/errorTracker";
import {
  sanitizeSearchTerm,
  setBoundedMapEntry,
} from "@/lib/security/requestValidation";
import { sanitizeExternalUrl } from "@/lib/security/urlSafety";
import { generateSurnameVariants } from "@/lib/translit/variants";
import type {
  GenealogyFocus,
  TreePerson,
  UserIntent,
} from "@/lib/tree/treeTypes";
import type { CountryCode, SurnameSignal } from "@/lib/types";

export interface SerperEvidenceItem {
  id: string;
  queryTag: string;
  query: string;
  title: string;
  url: string;
  domain: string;
  snippet: string;
  date?: string;
  linkedAncestorName: string;
}

interface RawSerperOrganic {
  title?: string;
  link?: string;
  snippet?: string;
  date?: string;
}

interface PlannedQuery {
  tag: string;
  q: string;
  num: number;
  linkedAncestorName: string;
}

const serperCache = new Map<
  string,
  { value: RawSerperOrganic[]; expiresAt: number }
>();

const MAX_SERPER_CACHE = 400;

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
}

/**
 * Extracts a father's given name stem from an Eastern European patronymic
 * (e.g. "Карловна" -> "Карл", "Яновна" -> "Ян", "Иванович" -> "Иван").
 */
export function extractFatherNameFromPatronymic(
  patronymic?: string
): string | null {
  if (!patronymic) return null;
  const clean = patronymic.trim();
  if (clean.length < 4) return null;

  const cyrStem = clean
    .replace(/(ович|евич|ич|овна|евна|ична|івна|ївна|ович)$/i, "")
    .trim();
  if (cyrStem !== clean && cyrStem.length >= 2) {
    return cyrStem;
  }

  const latStem = clean
    .replace(/(ovich|evich|ovna|evna|ivna|yevna)$/i, "")
    .trim();
  if (latStem !== clean && latStem.length >= 2) {
    return latStem;
  }

  return null;
}

/**
 * Masculine form heuristic for Russian/Ukrainian/Polish feminine surnames
 * so archive searches hit both "Ковальская" and "Ковальский", "Kowalska" and "Kowalski".
 */
function masculineSurnameVariant(surname: string): string {
  const s = surname.trim();
  if (/ская$/i.test(s)) return s.replace(/ская$/i, "ский");
  if (/цька$/i.test(s)) return s.replace(/цька$/i, "цький");
  if (/ська$/i.test(s)) return s.replace(/ська$/i, "ський");
  if (/ова$/i.test(s)) return s.replace(/ова$/i, "ов");
  if (/ева$/i.test(s)) return s.replace(/ева$/i, "ев");
  if (/ина$/i.test(s)) return s.replace(/ина$/i, "ин");
  if (/ska$/i.test(s)) return s.replace(/ska$/i, "ski");
  if (/cka$/i.test(s)) return s.replace(/cka$/i, "cki");
  return s;
}

export function buildOsintQueries(params: {
  people: TreePerson[];
  surnameSignals: SurnameSignal[];
  matchedCountries: CountryCode[];
  intent?: UserIntent;
  genealogyFocus?: GenealogyFocus[];
}): PlannedQuery[] {
  const {
    people,
    matchedCountries,
    intent = "citizenship",
    genealogyFocus = [],
  } = params;
  const isGenealogy = intent === "genealogy";

  // Prefer older generations (parents, grandparents, great-grandparents) for privacy & historical relevance.
  // Only fall back to self's surname if user didn't fill older generations.
  const olderAncestors = people
    .filter((p) => p.generation >= 1 && (p.lastName.trim() || p.birthPlace?.trim()))
    .sort((a, b) => b.generation - a.generation);

  const searchTargets =
    olderAncestors.length > 0
      ? olderAncestors
      : people.filter((p) => p.lastName.trim() || p.birthPlace?.trim());

  const queries: PlannedQuery[] = [];
  const seenQueryStrings = new Set<string>();

  const pushQuery = (q: PlannedQuery) => {
    const norm = q.q.trim().toLowerCase();
    if (!norm || seenQueryStrings.has(norm) || queries.length >= 10) return;
    seenQueryStrings.add(norm);
    queries.push(q);
  };

  // Deduplicate surnames while keeping the most informative ancestor (oldest, with birthplace/patronymic)
  const seenSurnames = new Set<string>();
  const surnameAnchors: Array<{ person: TreePerson; surname: string; label: string }> = [];

  for (const person of searchTargets) {
    const rawSurname = person.lastName.trim();
    if (!rawSurname) continue;
    const masc = masculineSurnameVariant(rawSurname);
    const key = masc.toLowerCase();
    if (seenSurnames.has(key)) continue;
    seenSurnames.add(key);

    const label = [person.firstName, person.middleName, person.lastName]
      .filter(Boolean)
      .join(" ")
      .trim() || rawSurname;
    surnameAnchors.push({ person, surname: masc, label });
  }

  // 1. OpenList & Soviet archival deportation/repression searches (up to 3 distinct surnames)
  for (const anchor of surnameAnchors.slice(0, 3)) {
    const variants = generateSurnameVariants(sanitizeSearchTerm(anchor.surname, 60));
    const cyrillic = sanitizeSearchTerm(variants.cyrillic, 60);
    const fatherStem = sanitizeSearchTerm(
      extractFatherNameFromPatronymic(anchor.person.middleName) ?? "",
      40
    );
    const place = sanitizeSearchTerm(anchor.person.birthPlace, 80);

    if (fatherStem && cyrillic) {
      pushQuery({
        tag: "openlist_patronymic",
        q: `site:ru.openlist.wiki "${cyrillic}" "${fatherStem}"`,
        num: 5,
        linkedAncestorName: anchor.label,
      });
    } else if (place && cyrillic) {
      pushQuery({
        tag: "openlist_place",
        q: `site:ru.openlist.wiki "${cyrillic}" "${place}"`,
        num: 5,
        linkedAncestorName: anchor.label,
      });
    } else if (cyrillic) {
      pushQuery({
        tag: "openlist_surname",
        q: `site:ru.openlist.wiki "${cyrillic}"`,
        num: 5,
        linkedAncestorName: anchor.label,
      });
    }
  }

  // 2. Public genealogy trees (WikiTree + Geni + VGD forum for genealogy intent) for top 2 surnames
  for (const anchor of surnameAnchors.slice(0, 2)) {
    const variants = generateSurnameVariants(sanitizeSearchTerm(anchor.surname, 60));
    const cyr = sanitizeSearchTerm(variants.cyrillic, 60);
    const latTerms = Array.from(
      new Set([variants.latinPrimary, ...variants.variants.slice(0, 2)])
    )
      .map((t) => sanitizeSearchTerm(t, 60))
      .filter(Boolean)
      .slice(0, 2)
      .map((t) => `"${t}"`)
      .join(" OR ");
    const place = sanitizeSearchTerm(anchor.person.birthPlace, 80);

    if (isGenealogy && cyr) {
      pushQuery({
        tag: "vgd_genealogy_forum",
        q: `(site:forum.vgd.ru OR site:familio.org) "${cyr}"${place ? ` "${place}"` : ""}`,
        num: 5,
        linkedAncestorName: anchor.label,
      });
    }

    if (latTerms) {
      pushQuery({
        tag: "genealogy_trees",
        q: `(site:wikitree.com OR site:geni.com) (${latTerms})${place ? ` "${place}"` : ""}`,
        num: 5,
        linkedAncestorName: anchor.label,
      });
    }
  }

  // 2b. Optional WWII / military archive mentions for genealogy mode
  if (
    isGenealogy &&
    surnameAnchors[0] &&
    (genealogyFocus.length === 0 || genealogyFocus.includes("war_archives"))
  ) {
    const a = surnameAnchors[0];
    const v = generateSurnameVariants(sanitizeSearchTerm(a.surname, 60));
    const cyr = sanitizeSearchTerm(v.cyrillic, 60);
    const fatherStem = sanitizeSearchTerm(
      extractFatherNameFromPatronymic(a.person.middleName) ?? "",
      40
    );
    const place = sanitizeSearchTerm(a.person.birthPlace, 80);
    if (cyr) {
      pushQuery({
        tag: "war_memory_archives",
        q: `(site:pamyat-naroda.ru OR site:obd-memorial.ru OR site:gwar.mil.ru) "${cyr}"${
          fatherStem ? ` "${fatherStem}"` : place ? ` "${place}"` : ""
        }`,
        num: 5,
        linkedAncestorName: a.label,
      });
    }
  }

  // 3. Targeted European archival portals (Polish State Archives / Geneteka / Arolsen / Yad Vashem)
  const primaryAnchor = surnameAnchors[0];
  if (primaryAnchor) {
    const v = generateSurnameVariants(sanitizeSearchTerm(primaryAnchor.surname, 60));
    const lat = sanitizeSearchTerm(v.latinPrimary, 60);
    const place = sanitizeSearchTerm(primaryAnchor.person.birthPlace, 80);

    if (
      lat &&
      (matchedCountries.includes("PL") ||
        matchedCountries.includes("LT") ||
        matchedCountries.includes("LV"))
    ) {
      pushQuery({
        tag: "polish_baltic_archives",
        q: `(site:szukajwarchiwach.gov.pl OR site:geneteka.genealodzy.pl) "${lat}"${place ? ` "${place}"` : ""}`,
        num: 5,
        linkedAncestorName: primaryAnchor.label,
      });
    }

    if (
      !isGenealogy &&
      (matchedCountries.includes("DE") ||
        matchedCountries.includes("IL") ||
        matchedCountries.includes("RO") ||
        matchedCountries.includes("PL"))
    ) {
      const targetAnchor =
        surnameAnchors.find((a) =>
          /шнайдер|schneider|muller|мюллер|вебер|weber|коган|kogan|левин|levin|шапиро|shapiro|бернштейн/i.test(
            a.surname
          )
        ) ?? primaryAnchor;
      const tv = generateSurnameVariants(sanitizeSearchTerm(targetAnchor.surname, 60));
      const tvLat = sanitizeSearchTerm(tv.latinPrimary, 60);
      const targetPlace = sanitizeSearchTerm(targetAnchor.person.birthPlace, 80);
      if (tvLat) {
        pushQuery({
          tag: "arolsen_wwii",
          q: `(site:collections.arolsen-archives.org OR site:yadvashem.org OR site:jewishgen.org) "${tvLat}"${
            targetPlace ? ` "${targetPlace}"` : ""
          }`,
          num: 5,
          linkedAncestorName: targetAnchor.label,
        });
      }
    }
  }

  // 4. Exact Local Archive & Civil/Parish Registry Discovery for entered birthplaces (up to 3 distinct towns)
  const seenPlaces = new Set<string>();
  for (const person of searchTargets) {
    const place = sanitizeSearchTerm(person.birthPlace, 80);
    if (!place) continue;
    const key = place.toLowerCase();
    if (seenPlaces.has(key)) continue;
    seenPlaces.add(key);

    const yearHint = (person.birthYear ?? "").replace(/[^\d]/g, "").slice(0, 4);
    const label =
      [person.firstName, person.middleName, person.lastName]
        .filter(Boolean)
        .join(" ")
        .trim() || place;

    pushQuery({
      tag: "local_archive_guide",
      q: isGenealogy
        ? `"${place}" ("метрические книги" OR "губерния" OR "уезд" OR "история" OR "архив" OR "księgi metrykalne")${
            yearHint ? ` ${yearHint}` : ""
          }`
        : `"${place}" (archive OR архив OR archiwum) ("vital records" OR "метрические книги" OR "księgi metrykalne" OR "ЗАГС" OR "Standesamt")${
            yearHint ? ` ${yearHint}` : ""
          }`,
      num: 4,
      linkedAncestorName: label,
    });

    if (seenPlaces.size >= 3) break;
  }

  // 5. Fallback general surname + genealogy/archive query if we still have < 4 queries
  if (queries.length < 4 && primaryAnchor) {
    const v = generateSurnameVariants(sanitizeSearchTerm(primaryAnchor.surname, 60));
    const cyr = sanitizeSearchTerm(v.cyrillic, 60);
    const lat = sanitizeSearchTerm(v.latinPrimary, 60);
    if (cyr || lat) {
      pushQuery({
        tag: "general_archive_mention",
        q: `("${cyr || lat}" OR "${lat || cyr}") (архив OR метрическая OR genealogy OR "family tree" OR deportation)`,
        num: 5,
        linkedAncestorName: primaryAnchor.label,
      });
    }
  }

  return queries;
}

interface SerperQueryOutcome {
  organic: RawSerperOrganic[];
  failed: boolean;
  statusCode?: number;
  detail?: string;
  error?: unknown;
}

async function executeSerperQuery(
  q: string,
  num: number,
  apiKey: string
): Promise<SerperQueryOutcome> {
  const cacheKey = `${q.toLowerCase()}|${num}`;
  const cached = serperCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return { organic: cached.value, failed: false };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);

  try {
    const res = await fetch("https://google.serper.dev/search", {
      method: "POST",
      headers: {
        "X-API-KEY": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ q, num }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      return {
        organic: [],
        failed: true,
        statusCode: res.status,
        detail: errBody.slice(0, 180) || `HTTP ${res.status}`,
      };
    }
    const data = (await res.json()) as { organic?: RawSerperOrganic[] };
    const organic = Array.isArray(data.organic) ? data.organic : [];
    setBoundedMapEntry(
      serperCache,
      cacheKey,
      {
        value: organic,
        expiresAt: Date.now() + 1000 * 60 * 30,
      },
      MAX_SERPER_CACHE
    );
    return { organic, failed: false };
  } catch (err) {
    clearTimeout(timer);
    return { organic: [], failed: true, error: err };
  }
}

export async function runSerperOsintSearch(params: {
  people: TreePerson[];
  surnameSignals: SurnameSignal[];
  matchedCountries: CountryCode[];
  intent?: UserIntent;
  genealogyFocus?: GenealogyFocus[];
}): Promise<{
  queriesExecuted: number;
  evidence: SerperEvidenceItem[];
}> {
  const apiKey = process.env.SERPER_API_KEY?.trim();
  if (!apiKey) {
    reportApiFailure({
      provider: "serper",
      operation: "osint_search",
      detail: "SERPER_API_KEY is not configured",
      severity: "warning",
      throttleMs: 300_000,
    });
    return { queriesExecuted: 0, evidence: [] };
  }

  const planned = buildOsintQueries(params);
  if (planned.length === 0) {
    return { queriesExecuted: 0, evidence: [] };
  }

  const results = await Promise.all(
    planned.map(async (item) => {
      const outcome = await executeSerperQuery(item.q, item.num, apiKey);
      return { item, ...outcome };
    })
  );

  const failures = results.filter((r) => r.failed);
  if (failures.length > 0) {
    const first = failures[0];
    const allFailed = failures.length === results.length;
    reportApiFailure({
      provider: "serper",
      operation: "osint_search",
      statusCode: first.statusCode,
      error: first.error,
      detail: first.detail,
      severity:
        allFailed ||
        first.statusCode === 400 ||
        first.statusCode === 402 ||
        first.statusCode === 403 ||
        first.statusCode === 429
          ? "error"
          : "warning",
      extra: {
        failed_queries: failures.length,
        total_queries: results.length,
      },
    });
  }

  const evidence: SerperEvidenceItem[] = [];
  const seenUrls = new Set<string>();
  let idx = 1;

  for (const { item, organic } of results) {
    for (const hit of organic) {
      const url = sanitizeExternalUrl(hit.link, { blockSocial: true });
      const title = hit.title?.trim();
      if (!url || !title || seenUrls.has(url)) continue;

      const domain = extractDomain(url);
      if (!domain) continue;

      seenUrls.add(url);
      evidence.push({
        id: `S${idx}`,
        queryTag: item.tag,
        query: item.q,
        title,
        url,
        domain,
        snippet: (hit.snippet ?? "").trim().slice(0, 320),
        date: hit.date,
        linkedAncestorName: item.linkedAncestorName,
      });
      idx += 1;
    }
  }

  return {
    queriesExecuted: planned.length,
    evidence: evidence.slice(0, 32),
  };
}
