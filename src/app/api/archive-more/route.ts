import { NextResponse } from "next/server";
import { queryCompGenBySurname } from "@/lib/osint/compgen";
import { queryGwarBySurnamePage } from "@/lib/osint/gwar";
import { maskDisplayTitle } from "@/lib/osint/miniResearch";
import { queryOpenListBySurnamePage } from "@/lib/osint/openlist";
import { searchWikiTreeWithStats } from "@/lib/osint/wikitree";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import { readJsonBodyWithLimit } from "@/lib/security/requestValidation";
import { isValidUuid, sanitizeExternalUrl } from "@/lib/security/urlSafety";
import { getTreeScan } from "@/lib/store/treeScanStore";
import { generateSurnameVariants } from "@/lib/translit/variants";
import type { RealTreeLead } from "@/lib/tree/treeTypes";
import type { CountryCode, Locale } from "@/lib/types";

const MAX_BODY_BYTES = 16 * 1024;
const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

function normalizeLocale(raw: unknown): Locale {
  if (raw === "ru" || raw === "uk" || raw === "en") return raw;
  return "ru";
}

function localizedText(
  locale: Locale,
  ru: string,
  uk: string,
  en: string
): string {
  if (locale === "ru") return ru;
  if (locale === "uk") return uk;
  return en;
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit("archive-more", ip, 25, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many requests" },
        {
          status: 429,
          headers: {
            ...NO_STORE_HEADERS,
            "Retry-After": String(rl.retryAfterSec),
          },
        }
      );
    }

    const parsed = await readJsonBodyWithLimit<{
      scanId?: unknown;
      locale?: unknown;
      limit?: unknown;
      existingUrls?: unknown;
    }>(req, MAX_BODY_BYTES);

    if (!parsed.ok) {
      return NextResponse.json(
        { error: "Invalid request" },
        { status: parsed.status, headers: NO_STORE_HEADERS }
      );
    }

    const rawScanId =
      typeof parsed.data.scanId === "string" ? parsed.data.scanId.trim() : "";
    if (!rawScanId || !isValidUuid(rawScanId)) {
      return NextResponse.json(
        { error: "Invalid scanId" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    const scanId = rawScanId;

    const entry = await getTreeScan(scanId);
    if (!entry) {
      return NextResponse.json(
        { error: "Report not found" },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    const locale = normalizeLocale(parsed.data.locale);
    const requestedLimit =
      typeof parsed.data.limit === "number" && Number.isFinite(parsed.data.limit)
        ? Math.max(1, Math.min(10, Math.floor(parsed.data.limit)))
        : 7;

    const existingUrls = new Set<string>(
      entry.fullReport.leads.map((l) => l.sourceUrl.toLowerCase())
    );
    if (Array.isArray(parsed.data.existingUrls)) {
      for (const u of parsed.data.existingUrls.slice(0, 60)) {
        if (typeof u === "string" && u.length > 0) {
          existingUrls.add(u.toLowerCase());
        }
      }
    }

    const primarySurname =
      entry.teaser.surnamesAnalyzed[0] ||
      entry.fullReport.surnameVariants?.[0]?.surname ||
      "";
    if (!primarySurname) {
      return NextResponse.json(
        { leads: [], hasMore: false },
        { headers: NO_STORE_HEADERS }
      );
    }

    const variant = generateSurnameVariants(primarySurname);
    const fallbackCountry: CountryCode =
      entry.teaser.matchedCountries[0] ?? "PL";
    const linkedAncestorName = primarySurname;

    const [gwarPage, openListPage, wikiTreePage, compGenSummary] =
      await Promise.all([
        queryGwarBySurnamePage(variant.cyrillic, 5, 5),
        queryOpenListBySurnamePage(variant.cyrillic, 6, 5),
        searchWikiTreeWithStats([variant], 6, 5),
        queryCompGenBySurname(variant.latinPrimary),
      ]);

    const extraLeads: RealTreeLead[] = [];
    const seen = new Set<string>(existingUrls);

    const pushLead = (lead: RealTreeLead) => {
      const safe = sanitizeExternalUrl(lead.sourceUrl);
      if (!safe) return;
      const key = safe.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      extraLeads.push({ ...lead, sourceUrl: safe });
    };

    for (const gw of gwarPage.records) {
      const place =
        gw.birthPlace ||
        localizedText(
          locale,
          "Архив Первой мировой (1914–1918)",
          "Архів Першої світової (1914–1918)",
          "WWI Archive (1914–1918)"
        );
      pushLead({
        id: `more-gwar-${gw.id}`,
        country: gw.detectedCountries[0] ?? fallbackCountry,
        matchStrength: "archive_record",
        sourceClass: "A",
        title: gw.fullName,
        maskedTitle: maskDisplayTitle(gw.fullName),
        era: gw.eventDate ? gw.eventDate.slice(0, 10) : "1914–1918",
        location: place,
        archiveRef: gw.militaryUnit,
        relationNote: localizedText(
          locale,
          `Однофамилец из архива GWAR по фамилии ${primarySurname}`,
          `Однофамілець з архіву GWAR за прізвищем ${primarySurname}`,
          `GWAR WWI archive match for ${primarySurname}`
        ),
        linkedAncestorName,
        summary: [
          gw.birthPlace
            ? localizedText(
                locale,
                `Место рождения: ${gw.birthPlace}.`,
                `Місце народження: ${gw.birthPlace}.`,
                `Birthplace: ${gw.birthPlace}.`
              )
            : null,
          gw.militaryUnit
            ? localizedText(
                locale,
                `Часть: ${gw.militaryUnit}.`,
                `Частина: ${gw.militaryUnit}.`,
                `Unit: ${gw.militaryUnit}.`
              )
            : null,
          gw.eventType ? `${gw.eventType}.` : null,
        ]
          .filter(Boolean)
          .join(" ") || gw.fullName,
        sourceName: "GWAR (Архив Первой мировой 1914–1918)",
        sourceUrl: gw.url,
      });
    }

    for (const ol of openListPage.records) {
      const place =
        ol.birthPlace ||
        ol.residence ||
        localizedText(
          locale,
          "Уточняется в карточке OpenList",
          "Уточнюється в картці OpenList",
          "See OpenList archive card"
        );
      pushLead({
        id: `more-ol-${ol.pageId}`,
        country: ol.detectedCountries[0] ?? fallbackCountry,
        matchStrength: "branch_lead",
        sourceClass: "B",
        title: ol.title,
        maskedTitle: maskDisplayTitle(ol.title),
        era: ol.birthDate || "1920–1953",
        location: place,
        nationality: ol.nationality,
        archiveRef: ol.archiveRef,
        relationNote: localizedText(
          locale,
          `Запись OpenList по фамилии ${primarySurname}`,
          `Запис OpenList за прізвищем ${primarySurname}`,
          `OpenList record matching ${primarySurname}`
        ),
        linkedAncestorName,
        summary:
          [
            ol.birthPlace
              ? localizedText(
                  locale,
                  `Место рождения: ${ol.birthPlace}.`,
                  `Місце народження: ${ol.birthPlace}.`,
                  `Birthplace: ${ol.birthPlace}.`
                )
              : null,
            ol.nationality
              ? localizedText(
                  locale,
                  `Национальность: ${ol.nationality}.`,
                  `Національність: ${ol.nationality}.`,
                  `Nationality: ${ol.nationality}.`
                )
              : null,
            ol.sentence ? ol.sentence : null,
          ]
            .filter(Boolean)
            .join(" ") || ol.title,
        sourceName: "OpenList (Открытый список)",
        sourceUrl: ol.url,
      });
    }

    for (const cg of compGenSummary.records.slice(0, 8)) {
      pushLead({
        id: `more-cg-${cg.id}`,
        country: cg.detectedCountries[0] ?? "DE",
        matchStrength: "archive_record",
        sourceClass: "B",
        title: cg.fullName,
        maskedTitle: maskDisplayTitle(cg.fullName),
        era: cg.birthYear || "1850–1945",
        location:
          cg.location ||
          localizedText(
            locale,
            "Немецкие архивные индексы CompGen",
            "Німецькі архівні індекси CompGen",
            "CompGen German archive index"
          ),
        relationNote: localizedText(
          locale,
          `Запись CompGen (${cg.databaseName}) по фамилии ${variant.latinPrimary}`,
          `Запис CompGen (${cg.databaseName}) за прізвищем ${variant.latinPrimary}`,
          `CompGen (${cg.databaseName}) match for ${variant.latinPrimary}`
        ),
        linkedAncestorName,
        summary:
          cg.details ||
          localizedText(
            locale,
            `Индексная запись в базе ${cg.databaseName} (${cg.fullName}).`,
            `Індексний запис у базі ${cg.databaseName} (${cg.fullName}).`,
            `Indexed entry in ${cg.databaseName} (${cg.fullName}).`
          ),
        sourceName: `CompGen (${cg.databaseName})`,
        sourceUrl: cg.url,
      });
    }

    for (const wt of wikiTreePage.records) {
      pushLead({
        id: `more-wt-${wt.wikiId}`,
        country: fallbackCountry,
        matchStrength: "branch_lead",
        sourceClass: "C",
        title: wt.shortName,
        maskedTitle: maskDisplayTitle(wt.shortName),
        era:
          [wt.birthDate?.slice(0, 4), wt.deathDate?.slice(0, 4)]
            .filter(Boolean)
            .join("–") || "XIX–XX",
        location:
          wt.birthLocation ||
          localizedText(
            locale,
            "Профиль в дереве WikiTree",
            "Профіль у дереві WikiTree",
            "WikiTree family profile"
          ),
        relationNote: localizedText(
          locale,
          `Однофамилец в генеалогическом дереве WikiTree (${variant.latinPrimary})`,
          `Однофамілець у генеалогічному дереві WikiTree (${variant.latinPrimary})`,
          `WikiTree genealogy profile for ${variant.latinPrimary}`
        ),
        linkedAncestorName,
        summary: localizedText(
          locale,
          `Профиль ${wt.shortName}${wt.birthLocation ? `, место рождения: ${wt.birthLocation}` : ""}${wt.birthDate ? `, род. ${wt.birthDate}` : ""}.`,
          `Профіль ${wt.shortName}${wt.birthLocation ? `, місце народження: ${wt.birthLocation}` : ""}${wt.birthDate ? `, нар. ${wt.birthDate}` : ""}.`,
          `WikiTree profile ${wt.shortName}${wt.birthLocation ? ` (${wt.birthLocation})` : ""}${wt.birthDate ? `, b. ${wt.birthDate}` : ""}.`
        ),
        sourceName: "WikiTree",
        sourceUrl: wt.url,
      });
    }

    // Interleave slightly by taking from each source so user sees variety across archives
    const trimmed = extraLeads.slice(0, requestedLimit);

    return NextResponse.json(
      {
        leads: trimmed,
        hasMore:
          (entry.fullReport.totalOpenArchiveMatches ?? 0) >
          entry.fullReport.leads.length + trimmed.length,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to load more records" },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
