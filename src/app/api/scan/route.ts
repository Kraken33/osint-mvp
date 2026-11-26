import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { matchHistoricalBorders } from "@/lib/borders/historicalBorders";
import { analyzeSurnames } from "@/lib/onomastics/surnameSignals";
import { buildDeepHuntLinks } from "@/lib/osint/deepLinks";
import { geocodeBirthplace } from "@/lib/osint/geocode";
import { searchOpenList } from "@/lib/osint/openlist";
import { searchWikiTree } from "@/lib/osint/wikitree";
import {
  buildArchiveLetters,
  evaluateEligibility,
} from "@/lib/rules/eligibilityEngine";
import { saveScan } from "@/lib/store/scanStore";
import { generateSurnameVariants } from "@/lib/translit/variants";
import type {
  CandidateProfile,
  ConfidenceLevel,
  CountryCode,
  RedactedPreview,
  RedactedRecordPreview,
  ScanApiResponse,
  ScanInput,
  ScanTeaser,
} from "@/lib/types";

function maskName(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => {
      if (part.startsWith("(") && part.endsWith(")")) return part;
      if (part.length <= 1) return "•";
      return part.charAt(0) + "•".repeat(Math.min(Math.max(part.length - 1, 3), 7));
    })
    .join(" ");
}

function buildCountrySummary(
  borders: ReturnType<typeof matchHistoricalBorders>,
  pathways: ReturnType<typeof evaluateEligibility>,
  signals: ReturnType<typeof analyzeSurnames>
): ScanTeaser["matchedCountries"] {
  const map = new Map<
    CountryCode,
    {
      country: CountryCode;
      confidence: ConfidenceLevel;
      topReason: { en: string; ru: string; uk: string };
    }
  >();

  for (const p of pathways) {
    if (!map.has(p.country)) {
      map.set(p.country, {
        country: p.country,
        confidence: p.confidence,
        topReason: p.title,
      });
    }
  }

  for (const b of borders) {
    if (b.isPrimaryCitizenshipBorder && !map.has(b.country)) {
      map.set(b.country, {
        country: b.country,
        confidence: "medium",
        topReason: b.name,
      });
    }
  }

  for (const s of signals) {
    for (const c of s.countries) {
      if (!map.has(c)) {
        map.set(c, {
          country: c,
          confidence: s.confidence,
          topReason: s.reason,
        });
      }
    }
  }

  return Array.from(map.values());
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<ScanInput>;
    const rawSurnames = Array.isArray(body.surnames)
      ? body.surnames.map((s) => String(s).trim()).filter(Boolean).slice(0, 4)
      : [];
    const firstName =
      typeof body.firstName === "string" ? body.firstName.trim() : "";
    const selectedCandidate: CandidateProfile | null =
      body.selectedCandidate && typeof body.selectedCandidate === "object"
        ? body.selectedCandidate
        : null;

    const rawBirthplace =
      typeof body.birthplace === "string" ? body.birthplace.trim() : "";
    const birthplace =
      rawBirthplace || selectedCandidate?.birthLocation?.trim() || "";

    const rawBirthYear =
      typeof body.birthYear === "number" && Number.isFinite(body.birthYear)
        ? Math.min(Math.max(Math.round(body.birthYear), 1850), 2025)
        : undefined;
    const birthYear = rawBirthYear ?? selectedCandidate?.birthYear;

    if (rawSurnames.length === 0 && !birthplace) {
      return NextResponse.json(
        { error: "Provide at least one surname or birthplace." },
        { status: 400 }
      );
    }

    const input: ScanInput = {
      firstName: firstName || undefined,
      surnames: rawSurnames,
      birthplace: birthplace || undefined,
      birthYear,
      selectedCandidate,
      clues: body.clues ?? {},
      locale: body.locale ?? "en",
    };

    const variantGroups = rawSurnames.map(generateSurnameVariants);
    const surnameSignals = analyzeSurnames(rawSurnames);

    const [coordinates, openList, wikiTree] = await Promise.all([
      geocodeBirthplace(input.birthplace),
      searchOpenList(variantGroups),
      searchWikiTree(variantGroups),
    ]);

    // Ensure selected candidate is merged prominently into the archive results & country signals
    if (selectedCandidate) {
      for (const c of selectedCandidate.detectedCountries) {
        if (!openList.detectedCountries.includes(c)) {
          openList.detectedCountries.push(c);
        }
      }
      if (selectedCandidate.source === "OpenList") {
        const pageIdMatch = selectedCandidate.id.match(/^openlist-(\d+)$/);
        const pageId = pageIdMatch
          ? Number.parseInt(pageIdMatch[1], 10)
          : Math.floor(Math.random() * 1_000_000);
        const alreadyIn = openList.records.some((r) => r.pageId === pageId);
        if (!alreadyIn) {
          openList.records.unshift({
            pageId,
            title: selectedCandidate.birthYear
              ? `${selectedCandidate.fullName} (${selectedCandidate.birthYear})`
              : selectedCandidate.fullName,
            birthDate: selectedCandidate.birthYear
              ? String(selectedCandidate.birthYear)
              : undefined,
            birthPlace: selectedCandidate.birthLocation,
            detectedCountries: selectedCandidate.detectedCountries,
            url: selectedCandidate.url,
          });
          openList.totalFound = openList.records.length;
          if (selectedCandidate.detectedCountries.length > 0) {
            openList.ethnicityMentions += 1;
          }
        }
      } else if (selectedCandidate.source === "WikiTree") {
        const wikiId = selectedCandidate.id.replace(/^wikitree-/, "");
        const alreadyIn = wikiTree.some((w) => w.wikiId === wikiId);
        if (!alreadyIn) {
          wikiTree.unshift({
            id: Math.floor(Math.random() * 1_000_000),
            wikiId,
            shortName: selectedCandidate.fullName,
            birthDate: selectedCandidate.birthYear
              ? String(selectedCandidate.birthYear)
              : undefined,
            birthLocation: selectedCandidate.birthLocation,
            url: selectedCandidate.url,
          });
        }
      }
    }

    const borders = coordinates
      ? matchHistoricalBorders(coordinates.lat, coordinates.lon, input.birthYear)
      : [];

    const pathways = evaluateEligibility({
      input,
      borders,
      surnameSignals,
      openList,
      variantGroups,
    });

    const deepLinks = buildDeepHuntLinks(variantGroups);
    const archiveLetters = buildArchiveLetters(input, variantGroups);

    const hasPrimaryBorder = borders.some((b) => b.isPrimaryCitizenshipBorder);
    const hasVolgaBorder = borders.some((b) => b.id === "VOLGA_GERMAN_REGION");
    const hasHighOrMediumPathway = pathways.some(
      (p) => p.confidence === "high" || p.confidence === "medium"
    );
    const hasArchiveHits = openList.totalFound > 0 || wikiTree.length > 0;

    // Strict Honesty Rule: only trigger findings & paywall if real evidence exists
    const hasInterestingFindings =
      hasPrimaryBorder ||
      hasVolgaBorder ||
      hasHighOrMediumPathway ||
      hasArchiveHits ||
      Boolean(selectedCandidate);

    const totalVariants = variantGroups.reduce(
      (acc, g) => acc + g.variants.length,
      0
    );

    const teaser: ScanTeaser = {
      coordinates,
      borders,
      matchedCountries: buildCountrySummary(borders, pathways, surnameSignals),
      openListCount: openList.totalFound,
      openListEthnicityCount: openList.ethnicityMentions,
      wikiTreeCount: wikiTree.length,
      variantCount: totalVariants,
      pathwayCount: pathways.length,
      surnameSignalsCount: surnameSignals.length,
    };

    const maskedRecords: RedactedRecordPreview[] = [
      ...openList.records.slice(0, 4).map((r) => ({
        maskedTitle: maskName(r.title),
        yearHint: r.birthDate?.slice(0, 4),
        countryHint: r.detectedCountries[0],
        source: "OpenList" as const,
      })),
      ...wikiTree.slice(0, 2).map((w) => ({
        maskedTitle: maskName(w.shortName),
        yearHint: w.birthDate?.slice(0, 4),
        source: "WikiTree" as const,
      })),
    ];

    const redactedPreview: RedactedPreview | null = hasInterestingFindings
      ? {
          maskedRecords,
          pathwayHeadlines: pathways.map((p) => ({
            country: p.country,
            legalBasis: p.legalBasis,
            checklistItemCount: p.requiredDocuments.en.length,
            confidence: p.confidence,
          })),
          lockedDeepLinksCount: deepLinks.length,
          lockedLettersCount: archiveLetters.length,
        }
      : null;

    const fullPayload = {
      pathways,
      surnameSignals,
      surnameVariants: variantGroups,
      openList,
      wikiTree,
      deepLinks,
      archiveLetters,
    };

    const scanId = randomUUID();
    saveScan({
      scanId,
      hasInterestingFindings,
      unlocked: !hasInterestingFindings,
      teaser,
      redactedPreview,
      fullPayload,
      createdAt: Date.now(),
    });

    const response: ScanApiResponse = {
      scanId,
      hasInterestingFindings,
      unlocked: !hasInterestingFindings,
      teaser,
      redactedPreview,
      ...(hasInterestingFindings ? {} : { fullPayload }),
    };

    return NextResponse.json(response);
  } catch (err) {
    console.error("Scan route error:", err);
    return NextResponse.json(
      { error: "Failed to run OSINT radar scan." },
      { status: 500 }
    );
  }
}
