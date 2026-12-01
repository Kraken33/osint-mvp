import { matchHistoricalBorders } from "@/lib/borders/historicalBorders";
import { analyzeSurnames } from "@/lib/onomastics/surnameSignals";
import { buildDeepHuntLinks } from "@/lib/osint/deepLinks";
import { geocodeBirthplace } from "@/lib/osint/geocode";
import { searchOpenList } from "@/lib/osint/openlist";
import {
  runSerperOsintSearch,
  type SerperEvidenceItem,
} from "@/lib/osint/serper";
import { searchWikiTree } from "@/lib/osint/wikitree";
import { generateSurnameVariants } from "@/lib/translit/variants";
import {
  formatPersonDisplayName,
  hasPersonAnyName,
  type FamilyTreeState,
  type LeadMatchStrength,
  type RealArchiveGuide,
  type RealBorderFinding,
  type RealTreeLead,
  type RedactedTreeLead,
  type TreeScanFullReport,
  type TreeScanTeaser,
} from "@/lib/tree/treeTypes";
import type {
  CountryCode,
  Locale,
  OpenListRecord,
  WikiTreeRecord,
} from "@/lib/types";

const VALID_COUNTRIES = new Set<CountryCode>([
  "DE",
  "IL",
  "RO",
  "PL",
  "HU",
  "BG",
  "LT",
  "LV",
  "GR",
]);

const GEMINI_MODELS = [
  "gemini-3-flash-preview",
  "gemini-3.8-flash",
  "gemini-3.1-flash-lite-preview",
  "gemini-3.5-flash-lite",
];

function isValidCountry(code: unknown): code is CountryCode {
  return typeof code === "string" && VALID_COUNTRIES.has(code as CountryCode);
}

export function maskDisplayTitle(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => {
      if (part.startsWith("(") && part.endsWith(")")) return part;
      if (/^\d{4}$/.test(part)) return part;
      if (part.length <= 1) return "•";
      return (
        part.charAt(0) + "•".repeat(Math.min(Math.max(part.length - 1, 3), 7))
      );
    })
    .join(" ");
}

function parseBirthYear(raw?: string): number | undefined {
  if (!raw) return undefined;
  const m = raw.match(/(18\d{2}|19\d{2}|20[0-2]\d)/);
  if (!m) return undefined;
  const yr = Number.parseInt(m[1], 10);
  return yr >= 1800 && yr <= 2025 ? yr : undefined;
}

interface UnifiedEvidence {
  evidenceId: string;
  sourceType: "OpenList" | "WikiTree" | "WebArchive";
  sourceName: string;
  title: string;
  url: string;
  era?: string;
  location?: string;
  nationality?: string;
  archiveRef?: string;
  snippet: string;
  detectedCountries: CountryCode[];
  linkedAncestorName: string;
}

interface GeminiRawSynthesis {
  executiveSummary?: string;
  leads?: Array<{
    evidenceId?: string;
    country?: string;
    matchStrength?: string;
    title?: string;
    era?: string;
    location?: string;
    nationality?: string;
    archiveRef?: string;
    relationNote?: string;
    linkedAncestorName?: string;
    summary?: string;
    citizenshipHint?: string;
  }>;
  archiveGuides?: Array<{
    evidenceId?: string;
    country?: string;
    archiveName?: string;
    location?: string;
    recordsHeld?: string;
    howToSearch?: string;
  }>;
}

function languageNameForLocale(locale: Locale): string {
  if (locale === "ru") return "Russian";
  if (locale === "uk") return "Ukrainian";
  return "English";
}

function stripJsonFences(text: string): string {
  return text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

async function callGeminiFlash(
  prompt: string
): Promise<GeminiRawSynthesis | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  for (const model of GEMINI_MODELS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 18000);

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
        apiKey
      )}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: "application/json",
          },
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (!res.ok) {
        if (res.status === 404 || res.status === 429 || res.status === 503) {
          continue;
        }
        return null;
      }

      const data = (await res.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
        }>;
      };
      const rawText = data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? "")
        .join("")
        .trim();
      if (!rawText) continue;

      const parsed = JSON.parse(stripJsonFences(rawText)) as GeminiRawSynthesis;
      return parsed;
    } catch {
      clearTimeout(timer);
      continue;
    }
  }

  return null;
}

function buildUnifiedEvidence(params: {
  openListRecords: OpenListRecord[];
  wikiTreeRecords: WikiTreeRecord[];
  serperEvidence: SerperEvidenceItem[];
  defaultAncestorLabel: string;
}): UnifiedEvidence[] {
  const items: UnifiedEvidence[] = [];
  const seenUrls = new Set<string>();
  let counter = 1;

  for (const rec of params.openListRecords) {
    if (seenUrls.has(rec.url)) continue;
    seenUrls.add(rec.url);
    const details = [
      rec.nationality ? `Nationality: ${rec.nationality}` : null,
      rec.birthPlace ? `Birthplace: ${rec.birthPlace}` : null,
      rec.residence ? `Residence/Exile: ${rec.residence}` : null,
      rec.sentence ? `Case: ${rec.sentence}` : null,
      rec.archiveRef ? `Archive Ref: ${rec.archiveRef}` : null,
    ]
      .filter(Boolean)
      .join(" | ");

    items.push({
      evidenceId: `E${counter++}`,
      sourceType: "OpenList",
      sourceName: "OpenList (Открытый список)",
      title: rec.title,
      url: rec.url,
      era: rec.birthDate,
      location: rec.birthPlace || rec.residence,
      nationality: rec.nationality,
      archiveRef: rec.archiveRef,
      snippet:
        details ||
        `Soviet political repression / ethnic deportation index entry: ${rec.title}`,
      detectedCountries: rec.detectedCountries,
      linkedAncestorName: params.defaultAncestorLabel,
    });
  }

  for (const wt of params.wikiTreeRecords) {
    if (seenUrls.has(wt.url)) continue;
    seenUrls.add(wt.url);
    items.push({
      evidenceId: `E${counter++}`,
      sourceType: "WikiTree",
      sourceName: "WikiTree",
      title: wt.shortName,
      url: wt.url,
      era: [wt.birthDate?.slice(0, 4), wt.deathDate?.slice(0, 4)]
        .filter(Boolean)
        .join("–") || undefined,
      location: wt.birthLocation,
      snippet: `WikiTree genealogy profile: ${wt.shortName}${
        wt.birthLocation ? ` (${wt.birthLocation})` : ""
      }${wt.birthDate ? `, b. ${wt.birthDate}` : ""}`,
      detectedCountries: [],
      linkedAncestorName: params.defaultAncestorLabel,
    });
  }

  for (const s of params.serperEvidence) {
    if (seenUrls.has(s.url)) continue;
    seenUrls.add(s.url);
    items.push({
      evidenceId: `E${counter++}`,
      sourceType: "WebArchive",
      sourceName: s.domain,
      title: s.title,
      url: s.url,
      era: s.date,
      snippet: `[${s.queryTag}] ${s.snippet}`,
      detectedCountries: [],
      linkedAncestorName: s.linkedAncestorName,
    });
  }

  return items.slice(0, 36);
}

function guessCountryFromEvidence(
  ev: UnifiedEvidence,
  fallbackCountry: CountryCode
): CountryCode {
  if (ev.detectedCountries.length > 0) return ev.detectedCountries[0];
  const blob = `${ev.title} ${ev.snippet} ${ev.sourceName}`.toLowerCase();
  if (/poland|polsk|szukajwarchiwach|geneteka|lwów|lviv|krak|warsz|поляк/i.test(blob))
    return "PL";
  if (/нем|german|deutsch|arolsen|standesamt|bundesarchiv|поволж|saratov|engels|pruss/i.test(blob))
    return "DE";
  if (/евр|jewish|yadvashem|shtetl|ashkenazi|pale|израил/i.test(blob))
    return "IL";
  if (/romani|bukovin|bessarab|chernivtsi|черновц|кишин|chisinau|румын/i.test(blob))
    return "RO";
  if (/latv|riga|рига|латыш|lvva/i.test(blob)) return "LV";
  if (/lithuan|vilnius|kaunas|вильнюс|литов|lvia/i.test(blob)) return "LT";
  if (/hungar|magyar|uzhhorod|закарпат|венгр/i.test(blob)) return "HU";
  if (/bulgar|болгар|bolhrad/i.test(blob)) return "BG";
  if (/greek|greece|грек|thessaloniki/i.test(blob)) return "GR";
  return fallbackCountry;
}

function buildDeterministicFallback(params: {
  evidence: UnifiedEvidence[];
  borderFindings: RealBorderFinding[];
  fallbackCountry: CountryCode;
  locale: Locale;
  surnameSignalsCount: number;
}): {
  executiveSummary: string;
  leads: RealTreeLead[];
  archiveGuides: RealArchiveGuide[];
} {
  const { evidence, borderFindings, fallbackCountry, locale } = params;

  const personEvidence = evidence.filter(
    (e) =>
      e.sourceType === "OpenList" ||
      e.sourceType === "WikiTree" ||
      !e.snippet.startsWith("[local_archive_guide]")
  );
  const archiveEvidence = evidence.filter((e) =>
    e.snippet.startsWith("[local_archive_guide]")
  );

  const leads: RealTreeLead[] = personEvidence.slice(0, 8).map((ev, idx) => {
    const country = guessCountryFromEvidence(ev, fallbackCountry);
    const relationNote =
      locale === "ru"
        ? ev.sourceType === "OpenList"
          ? "Архивная запись OpenList по фамилии (проверьте отчество и регион)"
          : "Совпадение фамильной ветки в открытом источнике"
        : locale === "uk"
          ? ev.sourceType === "OpenList"
            ? "Архівний запис OpenList за прізвищем (перевірте по батькові й регіон)"
            : "Збіг прізвища у відкритому джерелі"
          : ev.sourceType === "OpenList"
            ? "OpenList archive entry matching surname (verify patronymic & region)"
            : "Public genealogy/archive surname lead";

    return {
      id: `lead-${idx}-${ev.evidenceId}`,
      country,
      matchStrength:
        ev.nationality || ev.location || ev.archiveRef
          ? "branch_lead"
          : "archive_record",
      title: ev.title,
      maskedTitle: maskDisplayTitle(ev.title),
      era: ev.era || "1900–1945",
      location:
        ev.location ||
        (locale === "ru"
          ? "Указано в первоисточнике"
          : locale === "uk"
            ? "Вказано в першоджерелі"
            : "See source record"),
      nationality: ev.nationality,
      archiveRef: ev.archiveRef,
      relationNote,
      linkedAncestorName: ev.linkedAncestorName,
      sourceName: ev.sourceName,
      sourceUrl: ev.url,
      summary: ev.snippet.replace(/^\[[^\]]+\]\s*/, ""),
    };
  });

  const archiveGuides: RealArchiveGuide[] = archiveEvidence
    .slice(0, 4)
    .map((ev, idx) => ({
      id: `guide-${idx}-${ev.evidenceId}`,
      country: guessCountryFromEvidence(ev, fallbackCountry),
      archiveName: ev.title,
      location: ev.linkedAncestorName,
      recordsHeld: ev.snippet.replace(/^\[[^\]]+\]\s*/, ""),
      howToSearch:
        locale === "ru"
          ? "Откройте официальный ресурс архива и запросите выписку по фамилии, населённому пункту и году рождения."
          : locale === "uk"
            ? "Відкрийте офіційний ресурс архіву та замовте витяг за прізвищем, населеним пунктом і роком народження."
            : "Open the archive resource and request a vital-record search by surname, town, and birth year.",
      url: ev.url,
    }));

  const executiveSummary =
    locale === "ru"
      ? `Проверены открытые архивы (OpenList, WikiTree и поисковый индекс европейских архивов): найдено ${leads.length} реальных записей и ${borderFindings.length} совпадений по историческим границам 1918–1945 гг.`
      : locale === "uk"
        ? `Перевірено відкриті архіви (OpenList, WikiTree та пошуковий індекс європейських архівів): знайдено ${leads.length} реальних записів і ${borderFindings.length} збігів за історичними кордонами 1918–1945 рр.`
        : `Checked live public archives (OpenList, WikiTree, and indexed European archival portals): found ${leads.length} real leads and ${borderFindings.length} historical 1918–1945 border matches.`;

  return { executiveSummary, leads, archiveGuides };
}

export async function runDiyMiniResearch(
  tree: FamilyTreeState,
  locale: Locale
): Promise<{
  teaser: TreeScanTeaser;
  fullReport: TreeScanFullReport;
}> {
  const filledPeople = Object.values(tree)
    .filter(hasPersonAnyName)
    .sort((a, b) => b.generation - a.generation);

  const uniqueSurnames = Array.from(
    new Set(filledPeople.map((p) => p.lastName.trim()).filter(Boolean))
  );
  const variantGroups = uniqueSurnames.slice(0, 6).map(generateSurnameVariants);
  const surnameSignals = analyzeSurnames(uniqueSurnames);

  // 1. Geocode entered birthplaces & evaluate real historical borders (1918–1945)
  const peopleWithPlaces = filledPeople.filter((p) => p.birthPlace?.trim());
  const uniquePlaceQueries = Array.from(
    new Set(peopleWithPlaces.map((p) => p.birthPlace!.trim()))
  ).slice(0, 5);

  const geocodedPairs = await Promise.all(
    uniquePlaceQueries.map(async (q) => ({
      query: q,
      geo: await geocodeBirthplace(q),
    }))
  );
  const geoByQuery = new Map(
    geocodedPairs.map((item) => [item.query.toLowerCase(), item.geo])
  );

  const borderFindings: RealBorderFinding[] = [];
  const seenBorderKeys = new Set<string>();

  for (const person of peopleWithPlaces) {
    const place = person.birthPlace!.trim();
    const geo = geoByQuery.get(place.toLowerCase());
    if (!geo) continue;
    const birthYear = parseBirthYear(person.birthYear);
    const matched = matchHistoricalBorders(geo.lat, geo.lon, birthYear);
    const ancestorName = formatPersonDisplayName(person) || place;

    for (const b of matched) {
      const dedupKey = `${person.id}|${b.id}`;
      if (seenBorderKeys.has(dedupKey)) continue;
      seenBorderKeys.add(dedupKey);
      borderFindings.push({
        id: `border-${person.id}-${b.id}`,
        country: b.country,
        ancestorName,
        birthPlace: geo.displayName,
        era: b.era,
        borderName: b.name[locale],
        legalNote: b.note[locale],
        isPrimaryCitizenshipBorder: b.isPrimaryCitizenshipBorder,
      });
    }
  }

  // Initial country priorities before Serper
  const initialCountrySet = new Set<CountryCode>();
  for (const b of borderFindings) initialCountrySet.add(b.country);
  for (const s of surnameSignals) {
    for (const c of s.countries) initialCountrySet.add(c);
  }

  // 2. Run LIVE OpenList + WikiTree + Serper OSINT queries in parallel
  const [openListSummary, wikiTreeRecords, serperResult] = await Promise.all([
    searchOpenList(variantGroups, 3),
    searchWikiTree(variantGroups),
    runSerperOsintSearch({
      people: filledPeople,
      surnameSignals,
      matchedCountries: Array.from(initialCountrySet),
    }),
  ]);

  const primaryAncestor =
    filledPeople.find((p) => p.generation >= 1) ?? filledPeople[0];
  const defaultAncestorLabel = primaryAncestor
    ? formatPersonDisplayName(primaryAncestor) || primaryAncestor.lastName || "Family branch"
    : "Family branch";

  const unifiedEvidence = buildUnifiedEvidence({
    openListRecords: openListSummary.records,
    wikiTreeRecords,
    serperEvidence: serperResult.evidence,
    defaultAncestorLabel,
  });

  const evidenceById = new Map(
    unifiedEvidence.map((e) => [e.evidenceId, e])
  );

  // Determine fallback country if needed
  const preliminaryCountries = new Set<CountryCode>(initialCountrySet);
  for (const c of openListSummary.detectedCountries) {
    preliminaryCountries.add(c);
  }
  const fallbackCountry: CountryCode =
    Array.from(preliminaryCountries)[0] ?? "PL";

  // 3. Synthesize & verify with Gemini Flash (closed-world strict evidence grounding)
  const treeDescription = filledPeople.map((p) => ({
    relation: p.relation,
    generation: p.generation,
    // Strip living user's exact full name from external reasoning if older generations exist
    name:
      p.generation === 0 && filledPeople.some((x) => x.generation >= 1)
        ? `[User - surname: ${p.lastName || "unknown"}]`
        : formatPersonDisplayName(p),
    birthPlace: p.birthPlace?.trim() || undefined,
    birthYear: p.birthYear?.trim() || undefined,
  }));

  const prompt = `You are an expert European & post-Soviet archival genealogy OSINT analyst.
Analyze the user's family tree and the REAL web & archive evidence retrieved below.

STRICT RULES (NEVER VIOLATE):
1. CLOSED-WORLD EVIDENCE ONLY: Every lead and every archiveGuide MUST reference an exact "evidenceId" from the EVIDENCE_LIST below. NEVER invent people, names, dates, archive numbers, or URLs.
2. BE HONEST ABOUT MATCH QUALITY:
   - "exact_lead": strong alignment on surname + patronymic/first name OR surname + exact ancestral town/era.
   - "branch_lead": same surname in a relevant historical region/archive (OpenList, WikiTree, Geni, Arolsen, Polish/Baltic archives) — always note the user must verify exact kinship.
   - "archive_record": relevant historical/surname archive reference.
3. FILTER OUT NOISE: Ignore irrelevant modern celebrities, unrelated news, or wrong-country coincidences unless clearly relevant.
4. VALID COUNTRY CODES ONLY: Choose country strictly from ["DE","IL","RO","PL","HU","BG","LT","LV","GR"].
5. LANGUAGE: Write ALL descriptive text fields (executiveSummary, relationNote, summary, citizenshipHint, archiveName, recordsHeld, howToSearch) in ${languageNameForLocale(locale)}.
6. Output valid JSON matching this schema:
{
  "executiveSummary": "2-3 concise sentences summarizing real findings (border matches, verified archive records, and best next steps).",
  "leads": [
    {
      "evidenceId": "E1",
      "country": "DE",
      "matchStrength": "exact_lead | branch_lead | archive_record",
      "title": "Real person or record title from the evidence",
      "era": "e.g. 1919 or 1920-1939",
      "location": "Location from evidence or ancestral region",
      "nationality": "Optional real nationality if explicitly stated in evidence",
      "archiveRef": "Optional real archive fond/case ref if stated in evidence",
      "relationNote": "Honest explanation of how this real record relates to the entered ancestor",
      "linkedAncestorName": "Name of ancestor from FAMILY_TREE",
      "summary": "2 concise sentences explaining what the real source shows and why it matters.",
      "citizenshipHint": "Optional concise citizenship/repatriation relevance (e.g. Germany BVFG § 4, Romania Art. 11, Poland Karta Polaka, Israel Law of Return)"
    }
  ],
  "archiveGuides": [
    {
      "evidenceId": "E10",
      "country": "PL",
      "archiveName": "Real archive or portal name from evidence",
      "location": "Town/Region covered",
      "recordsHeld": "What records (vital/metric/ZAGS/deportation) are relevant",
      "howToSearch": "Practical 1-sentence instruction for requesting or searching records there"
    }
  ]
}
Select up to 8 strongest real leads (prioritizing OpenList records with real nationality/birthplace/archiveRef, WikiTree/Geni profiles, and European archival hits) and up to 4 archiveGuides.

FAMILY_TREE:
${JSON.stringify(treeDescription, null, 2)}

HISTORICAL_BORDER_MATCHES:
${JSON.stringify(borderFindings, null, 2)}

SURNAME_ONOMASTIC_SIGNALS:
${JSON.stringify(
  surnameSignals.map((s) => ({
    surname: s.surname,
    origin: s.origin,
    countries: s.countries,
    confidence: s.confidence,
  })),
  null,
  2
)}

EVIDENCE_LIST:
${JSON.stringify(
  unifiedEvidence.map((e) => ({
    evidenceId: e.evidenceId,
    sourceType: e.sourceType,
    sourceName: e.sourceName,
    title: e.title,
    era: e.era,
    location: e.location,
    nationality: e.nationality,
    archiveRef: e.archiveRef,
    snippet: e.snippet,
    linkedAncestorName: e.linkedAncestorName,
  })),
  null,
  2
)}`;

  let usedAiSynthesis = false;
  let leads: RealTreeLead[] = [];
  let archiveGuides: RealArchiveGuide[] = [];
  let executiveSummary = "";

  if (unifiedEvidence.length > 0 || borderFindings.length > 0) {
    const aiResult = await callGeminiFlash(prompt);

    if (aiResult) {
      usedAiSynthesis = true;
      executiveSummary =
        typeof aiResult.executiveSummary === "string"
          ? aiResult.executiveSummary.trim()
          : "";

      const seenLeadUrls = new Set<string>();
      for (const raw of aiResult.leads ?? []) {
        const ev = raw.evidenceId ? evidenceById.get(raw.evidenceId) : undefined;
        // Strict anti-hallucination gate: drop anything not backed by a real fetched evidence item
        if (!ev || seenLeadUrls.has(ev.url)) continue;
        seenLeadUrls.add(ev.url);

        const strength: LeadMatchStrength =
          raw.matchStrength === "exact_lead" ||
          raw.matchStrength === "branch_lead" ||
          raw.matchStrength === "archive_record"
            ? raw.matchStrength
            : "branch_lead";

        const title = (raw.title?.trim() || ev.title).slice(0, 140);
        const country: CountryCode = isValidCountry(raw.country)
          ? raw.country
          : guessCountryFromEvidence(ev, fallbackCountry);

        leads.push({
          id: `lead-${ev.evidenceId}`,
          country,
          matchStrength: strength,
          title,
          maskedTitle: maskDisplayTitle(title),
          era: (raw.era?.trim() || ev.era || "1900–1945").slice(0, 40),
          location: (
            raw.location?.trim() ||
            ev.location ||
            ev.sourceName
          ).slice(0, 120),
          nationality: raw.nationality?.trim() || ev.nationality,
          archiveRef: raw.archiveRef?.trim() || ev.archiveRef,
          relationNote: (raw.relationNote?.trim() || ev.sourceName).slice(
            0,
            160
          ),
          linkedAncestorName: (
            raw.linkedAncestorName?.trim() || ev.linkedAncestorName
          ).slice(0, 100),
          sourceName: ev.sourceName,
          sourceUrl: ev.url,
          summary: (
            raw.summary?.trim() || ev.snippet.replace(/^\[[^\]]+\]\s*/, "")
          ).slice(0, 400),
          citizenshipHint: raw.citizenshipHint?.trim()?.slice(0, 260),
        });
      }

      const seenGuideUrls = new Set<string>();
      for (const raw of aiResult.archiveGuides ?? []) {
        const ev = raw.evidenceId ? evidenceById.get(raw.evidenceId) : undefined;
        if (!ev || seenGuideUrls.has(ev.url)) continue;
        seenGuideUrls.add(ev.url);

        archiveGuides.push({
          id: `guide-${ev.evidenceId}`,
          country: isValidCountry(raw.country)
            ? raw.country
            : guessCountryFromEvidence(ev, fallbackCountry),
          archiveName: (raw.archiveName?.trim() || ev.title).slice(0, 140),
          location: (raw.location?.trim() || ev.linkedAncestorName).slice(
            0,
            100
          ),
          recordsHeld: (
            raw.recordsHeld?.trim() || ev.snippet.replace(/^\[[^\]]+\]\s*/, "")
          ).slice(0, 280),
          howToSearch: (raw.howToSearch?.trim() || "").slice(0, 260),
          url: ev.url,
        });
      }
    }
  }

  // Fallback if Gemini wasn't available or returned empty despite real evidence
  if (leads.length === 0 && unifiedEvidence.length > 0) {
    const fallback = buildDeterministicFallback({
      evidence: unifiedEvidence,
      borderFindings,
      fallbackCountry,
      locale,
      surnameSignalsCount: surnameSignals.length,
    });
    leads = fallback.leads;
    if (archiveGuides.length === 0) archiveGuides = fallback.archiveGuides;
    if (!executiveSummary) executiveSummary = fallback.executiveSummary;
  }

  if (!executiveSummary) {
    executiveSummary =
      locale === "ru"
        ? `Мы проанализировали ${filledPeople.length} чел. из вашего дерева, проверили открытые архивы и исторические границы 1918–1945 гг. Добавьте населённый пункт и примерный год рождения бабушек/дедушек, чтобы получить более точные архивные фонды.`
        : locale === "uk"
          ? `Ми проаналізували ${filledPeople.length} ос. із вашого дерева, перевірили відкриті архіви та історичні кордони 1918–1945 рр. Додайте населений пункт і приблизний рік народження бабусь/дідусів для точнішого пошуку.`
          : `We analyzed ${filledPeople.length} people in your tree across live public archives and 1918–1945 historical borders. Adding birthplaces and approximate birth years for grandparents unlocks deeper local archive matching.`;
  }

  // Final aggregated matched countries ordered by real strength
  const countryOrder = new Set<CountryCode>();
  for (const b of borderFindings) {
    if (b.isPrimaryCitizenshipBorder) countryOrder.add(b.country);
  }
  for (const l of leads) countryOrder.add(l.country);
  for (const b of borderFindings) countryOrder.add(b.country);
  for (const s of surnameSignals) {
    for (const c of s.countries) countryOrder.add(c);
  }

  const matchedCountries = Array.from(countryOrder).slice(0, 6);
  const deepLinks = buildDeepHuntLinks(variantGroups);

  const maxGen = filledPeople.reduce(
    (max, p) => Math.max(max, p.generation),
    0
  );

  const lockedLeads: RedactedTreeLead[] = leads.map((l) => ({
    id: l.id,
    country: l.country,
    matchStrength: l.matchStrength,
    maskedTitle: l.maskedTitle,
    era: l.era,
    sourceName: l.sourceName,
  }));

  const teaser: TreeScanTeaser = {
    matchedCountries,
    totalLeads: leads.length,
    totalSourcesChecked:
      openListSummary.records.length +
      wikiTreeRecords.length +
      serperResult.queriesExecuted,
    borderMatchesCount: borderFindings.length,
    enteredPeopleCount: Math.max(1, filledPeople.length),
    generationsFilled: maxGen + 1,
    surnamesAnalyzed: uniqueSurnames.slice(0, 6),
    usedAiSynthesis,
    lockedLeads,
    borderFindingsPreview: borderFindings.slice(0, 4).map((b) => ({
      country: b.country,
      era: b.era,
      borderName: b.borderName,
      birthPlace: b.birthPlace,
    })),
  };

  const fullReport: TreeScanFullReport = {
    executiveSummary,
    matchedCountries,
    leads,
    borderFindings,
    archiveGuides,
    deepLinks,
    surnameSignals: surnameSignals.map((s) => ({
      surname: s.surname,
      origin: s.origin,
      countries: s.countries,
      confidence: s.confidence,
      reason: s.reason[locale],
    })),
  };

  return { teaser, fullReport };
}
