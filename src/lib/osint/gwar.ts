/**
 * Direct live client for GWAR (gwar.mil.ru — Portal of WWI 1914–1918 Heroes of the Russian Empire).
 * API contract and Russian Trusted CA bundle adapted from DenisSergeevitch/ex-ussr-kinship-research (MIT License).
 */
import fs from "node:fs";
import https from "node:https";
import path from "node:path";
import tls from "node:tls";
import { reportApiFailure } from "@/lib/monitoring/errorTracker";
import {
  sanitizeSearchTerm,
  setBoundedMapEntry,
} from "@/lib/security/requestValidation";
import type { CountryCode, SurnameVariantGroup } from "@/lib/types";

export interface GwarRecord {
  id: string;
  cardType: string;
  fullName: string;
  birthPlace?: string;
  gubernia?: string;
  uezd?: string;
  volost?: string;
  militaryUnit?: string;
  eventDate?: string;
  eventType?: string;
  url: string;
  detectedCountries: CountryCode[];
}

export interface GwarSearchSummary {
  totalFound: number;
  records: GwarRecord[];
}

const GWAR_HOST = "gwar.mil.ru";
const GWAR_BASE = `https://${GWAR_HOST}`;
const GWAR_ENTITIES = [
  "chelovek_donesenie",
  "chelovek_gospital",
  "chelovek_nagrazhdenie",
  "chelovek_plen",
] as const;
const GWAR_CARD_PAGES = new Set([
  "chelovek_donesenie",
  "chelovek_gospital",
  "chelovek_plen",
]);

const gwarCache = new Map<
  string,
  { value: GwarRecord[]; expiresAt: number }
>();
const MAX_GWAR_CACHE = 250;

let cachedCaBundle: string[] | null = null;

function getGwarCaBundle(): string[] {
  if (cachedCaBundle) return cachedCaBundle;
  const certs = [...tls.rootCertificates];
  const caDir = path.join(process.cwd(), "src", "lib", "osint", "ca");
  for (const file of [
    "russian_trusted_root_ca.pem",
    "russian_trusted_sub_ca.pem",
  ]) {
    try {
      const fullPath = path.join(caDir, file);
      if (fs.existsSync(/*turbopackIgnore: true*/ fullPath)) {
        certs.push(fs.readFileSync(/*turbopackIgnore: true*/ fullPath, "utf8"));
      }
    } catch {
      // Ignore missing CA file; default roots still apply
    }
  }
  cachedCaBundle = certs;
  return certs;
}

function masculineCyrillicSurname(raw: string): string {
  const s = raw.trim();
  if (/ская$/i.test(s)) return s.replace(/ская$/i, "ский");
  if (/цька$/i.test(s)) return s.replace(/цька$/i, "цький");
  if (/ська$/i.test(s)) return s.replace(/ська$/i, "ський");
  if (/ова$/i.test(s)) return s.replace(/ова$/i, "ов");
  if (/ева$/i.test(s)) return s.replace(/ева$/i, "ев");
  if (/ина$/i.test(s)) return s.replace(/ина$/i, "ин");
  return s;
}

function inferCountryFromGubernia(placeBlob: string): CountryCode[] {
  const text = placeBlob.toLowerCase();
  const countries = new Set<CountryCode>();
  if (
    /варшав|люблин|калиш|келец|ломжин|петроков|плоцк|радом|седлец|сувалк|гродн|волын|подоль|галиц|львов/i.test(
      text
    )
  ) {
    countries.add("PL");
  }
  if (/бессараб|кишин|бендер|измаил|хотин|аккерман|буковин|чернов/i.test(text)) {
    countries.add("RO");
  }
  if (/курлянд|лифлянд|риг|рижск|двинск|витебск/i.test(text)) {
    countries.add("LV");
  }
  if (/ковен|вилен|вильн|сувалк/i.test(text)) {
    countries.add("LT");
  }
  if (/саратов|самар|немец|причерномор|таврич|херсон|екатеринослав/i.test(text)) {
    countries.add("DE");
  }
  return Array.from(countries);
}

interface RawGwarHit {
  _id?: string;
  _type?: string;
  _source?: {
    last_name?: string;
    first_name?: string;
    middle_name?: string;
    birth_place?: string;
    birth_place_volost?: string;
    birth_place_uezd?: string;
    birth_place_gubernia?: string;
    military_unit_name?: string;
    event_date_from?: string;
    reason_of_disposal?: string;
    v_kakom_dokumente?: string;
  };
}

interface RawGwarResponse {
  response?: {
    hits?: {
      hits?: RawGwarHit[];
    };
  };
  hits?: {
    hits?: RawGwarHit[];
  };
}

function postGwarJson(
  payload: Record<string, unknown>,
  timeoutMs = 5500
): Promise<RawGwarResponse | null> {
  return new Promise((resolve) => {
    const body = JSON.stringify(payload);
    let settled = false;
    const finish = (val: RawGwarResponse | null) => {
      if (settled) return;
      settled = true;
      resolve(val);
    };

    const req = https.request(
      {
        hostname: GWAR_HOST,
        port: 443,
        path: "/gt_data/?builder=Heroes",
        method: "POST",
        ca: getGwarCaBundle(),
        rejectUnauthorized: true,
        timeout: timeoutMs,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Content-Length": Buffer.byteLength(body),
          Accept: "application/json, text/plain, */*",
          Referer: `${GWAR_BASE}/heroes/`,
          Origin: GWAR_BASE,
          "User-Agent": "RootsRadarBot/1.0 (+https://rootsradar.cc)",
        },
      },
      (res) => {
        if (!res.statusCode || res.statusCode < 200 || res.statusCode >= 300) {
          res.resume();
          finish(null);
          return;
        }
        const chunks: Buffer[] = [];
        let totalBytes = 0;
        res.on("data", (chunk: Buffer) => {
          totalBytes += chunk.length;
          if (totalBytes > 512 * 1024) {
            req.destroy();
            finish(null);
            return;
          }
          chunks.push(chunk);
        });
        res.on("end", () => {
          try {
            const parsed = JSON.parse(
              Buffer.concat(chunks).toString("utf8")
            ) as RawGwarResponse;
            finish(parsed);
          } catch {
            finish(null);
          }
        });
      }
    );

    req.on("timeout", () => {
      req.destroy();
      finish(null);
    });
    req.on("error", () => {
      finish(null);
    });

    req.write(body);
    req.end();
  });
}

async function queryGwarBySurname(
  cyrillicSurname: string,
  maxRecords = 5
): Promise<GwarRecord[]> {
  const clean = sanitizeSearchTerm(masculineCyrillicSurname(cyrillicSurname), 50);
  if (!clean || !/[а-яёіїє]/i.test(clean)) return [];

  const cacheKey = clean.toLowerCase();
  const cached = gwarCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  const raw = await postGwarJson({
    indices: ["gwar"],
    entities: [...GWAR_ENTITIES],
    queryFields: { last_name: clean },
    filterFields: {},
    facetField: null,
    from: 0,
    size: maxRecords,
    builderType: "Heroes",
  });

  if (!raw) return [];

  const box = raw.response?.hits ?? raw.hits;
  const hits = Array.isArray(box?.hits) ? box.hits : [];
  const records: GwarRecord[] = [];
  const seenIds = new Set<string>();

  for (const hit of hits) {
    const id = hit._id ? String(hit._id).trim() : "";
    const type = hit._type ? String(hit._type).trim() : "";
    const src = hit._source;
    if (!id || !src || seenIds.has(`${type}:${id}`)) continue;
    seenIds.add(`${type}:${id}`);

    const fullName = [src.last_name, src.first_name, src.middle_name]
      .map((s) => (s ?? "").trim())
      .filter(Boolean)
      .join(" ");
    if (!fullName) continue;

    const placeParts = [
      src.birth_place_gubernia,
      src.birth_place_uezd,
      src.birth_place_volost,
      src.birth_place,
    ]
      .map((s) => (s ?? "").trim())
      .filter(Boolean);
    const placeJoined = placeParts.join(", ");

    const cardUrl =
      GWAR_CARD_PAGES.has(type) && /^[0-9]+$/.test(id)
        ? `${GWAR_BASE}/heroes/${type}${id}/`
        : `${GWAR_BASE}/heroes/`;

    records.push({
      id: `${type || "gwar"}-${id}`,
      cardType: type || "gwar",
      fullName,
      birthPlace: placeJoined || undefined,
      gubernia: src.birth_place_gubernia?.trim() || undefined,
      uezd: src.birth_place_uezd?.trim() || undefined,
      volost: src.birth_place_volost?.trim() || undefined,
      militaryUnit: src.military_unit_name?.trim() || undefined,
      eventDate: src.event_date_from?.trim() || undefined,
      eventType: src.reason_of_disposal?.trim() || undefined,
      url: cardUrl,
      detectedCountries: inferCountryFromGubernia(placeJoined),
    });
  }

  setBoundedMapEntry(
    gwarCache,
    cacheKey,
    {
      value: records,
      expiresAt: Date.now() + 1000 * 60 * 60 * 6, // 6h cache
    },
    MAX_GWAR_CACHE
  );

  return records;
}

/**
 * Queries live WWI 1914–1918 GWAR archive cards for up to 2 surnames in parallel.
 * Fails silently (returns empty summary) if the upstream archive is unreachable so
 * primary OSINT scans are never slowed down or broken.
 */
export async function searchGwarWwi(
  variantGroups: SurnameVariantGroup[],
  maxSurnames = 2
): Promise<GwarSearchSummary> {
  const cyrillicQueries = Array.from(
    new Set(
      variantGroups
        .map((vg) => vg.cyrillic.trim())
        .filter((s) => s.length >= 2)
    )
  ).slice(0, maxSurnames);

  if (cyrillicQueries.length === 0) {
    return { totalFound: 0, records: [] };
  }

  try {
    const batches = await Promise.all(
      cyrillicQueries.map((s) => queryGwarBySurname(s, 5))
    );
    const merged: GwarRecord[] = [];
    const seen = new Set<string>();
    for (const rec of batches.flat()) {
      if (seen.has(rec.id)) continue;
      seen.add(rec.id);
      merged.push(rec);
    }
    return {
      totalFound: merged.length,
      records: merged.slice(0, 8),
    };
  } catch (err) {
    reportApiFailure({
      provider: "gwar",
      operation: "ww1_archive_search",
      error: err,
      severity: "warning",
      throttleMs: 600_000,
    });
    return { totalFound: 0, records: [] };
  }
}
