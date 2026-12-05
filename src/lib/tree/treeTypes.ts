import type {
  ConfidenceLevel,
  CountryCode,
  DeepHuntLink,
  Locale,
} from "@/lib/types";

export type PersonRelation =
  | "self"
  | "mother"
  | "father"
  | "maternal_gm"
  | "maternal_gf"
  | "paternal_gm"
  | "paternal_gf"
  | "great_gm"
  | "great_gf"
  | "parent"
  | "grandparent"
  | "great_grandparent"
  | "ancestor";

export type TreeGeneration = 0 | 1 | 2 | 3;

export type UserIntent = "citizenship" | "genealogy";

export type OnboardingEntryMode = "quick" | "wizard" | "tree";

export type GenealogyFocus =
  | "surname_origin"
  | "town_history"
  | "relatives"
  | "war_archives";

export interface GeocodedMapPlace {
  id: string;
  kind: "ancestor" | "archive_lead";
  label: string;
  place: string;
  birthYear?: string;
  lat: number;
  lon: number;
  country?: CountryCode;
  matchedBorderIds: string[];
  note?: string;
  sourceName?: string;
}

export interface SurnameVariantPreview {
  surname: string;
  cyrillic: string;
  latinPrimary: string;
  variants: string[];
  dmSoundex?: string;
}

export interface TownHistoricalContext {
  ancestorName: string;
  place: string;
  birthYear?: string;
  historicalRegion: string;
  summary: string;
}

export interface FreePathwayPreview {
  id: string;
  country: CountryCode;
  programTitle: string;
  legalBasis: string;
  confidence: ConfidenceLevel;
  summary: string;
  languageRequirement: string;
  benefitsToday: string[];
  matchedReason: string;
}

export interface TreePerson {
  id: string;
  generation: TreeGeneration;
  relation: PersonRelation;
  firstName: string;
  lastName: string;
  middleName: string;
  birthPlace?: string;
  birthYear?: string;
}

export type FamilyTreeState = Record<string, TreePerson>;

export type LeadMatchStrength = "exact_lead" | "branch_lead" | "archive_record";

/** Source reliability class inspired by DenisSergeevitch/ex-ussr-kinship-research (MIT):
 * A = official/institutional archive, B = reputable curated index, C = community/genealogy lead
 */
export type SourceTrustClass = "A" | "B" | "C";

export interface RealTreeLead {
  id: string;
  country: CountryCode;
  matchStrength: LeadMatchStrength;
  sourceClass?: SourceTrustClass;
  title: string;
  maskedTitle: string;
  era: string;
  location: string;
  nationality?: string;
  archiveRef?: string;
  relationNote: string;
  linkedAncestorName: string;
  sourceName: string;
  sourceUrl: string;
  summary: string;
  citizenshipHint?: string;
}

export interface RedactedTreeLead {
  id: string;
  country: CountryCode;
  matchStrength: LeadMatchStrength;
  maskedTitle: string;
  era: string;
  sourceName: string;
}

export interface RealArchiveGuide {
  id: string;
  country: CountryCode;
  archiveName: string;
  location: string;
  recordsHeld: string;
  howToSearch: string;
  url: string;
}

export interface RealBorderFinding {
  id: string;
  country: CountryCode;
  ancestorName: string;
  birthPlace: string;
  era: string;
  borderName: string;
  legalNote: string;
  isPrimaryCitizenshipBorder: boolean;
}

export interface TreeScanTeaser {
  intent?: UserIntent;
  entryMode?: OnboardingEntryMode;
  knowsBenefits?: boolean;
  genealogyFocus?: GenealogyFocus[];
  matchedCountries: CountryCode[];
  totalLeads: number;
  totalSourcesChecked: number;
  borderMatchesCount: number;
  archiveGuidesCount?: number;
  enteredPeopleCount: number;
  generationsFilled: number;
  surnamesAnalyzed: string[];
  usedAiSynthesis: boolean;
  lockedLeads: RedactedTreeLead[];
  borderFindingsPreview: Array<{
    country: CountryCode;
    era: string;
    borderName: string;
    birthPlace: string;
  }>;
}

export interface OpenArchiveSourceStat {
  sourceId: "gwar" | "openlist" | "wikitree" | "compgen";
  sourceName: string;
  totalFound: number;
  isEstimatePlus?: boolean;
}

export interface TreeScanFullReport {
  intent?: UserIntent;
  entryMode?: OnboardingEntryMode;
  executiveSummary: string;
  familyStory?: string;
  gapAnalysis?: string;
  recommendedDeepActions?: string[];
  matchedCountries: CountryCode[];
  leads: RealTreeLead[];
  openArchiveStats?: OpenArchiveSourceStat[];
  totalOpenArchiveMatches?: number;
  totalOpenArchiveMatchesPlus?: boolean;
  borderFindings: RealBorderFinding[];
  archiveGuides: RealArchiveGuide[];
  deepLinks: DeepHuntLink[];
  geocodedPlaces?: GeocodedMapPlace[];
  surnameVariants?: SurnameVariantPreview[];
  townContexts?: TownHistoricalContext[];
  freePathwayPreviews?: FreePathwayPreview[];
  surnameSignals: Array<{
    surname: string;
    origin: string;
    countries: CountryCode[];
    confidence: ConfidenceLevel;
    reason: string;
  }>;
}

export type ReportTier = "locked" | "basic" | "deep_archive" | "full_dossier";

export type PaidReportTier = Exclude<ReportTier, "locked">;

export const TIER_PRICE_EUR: Record<PaidReportTier, number> = {
  basic: 0,
  deep_archive: 5,
  full_dossier: 15,
};

export const TIER_MAX_FILES: Record<PaidReportTier, number> = {
  basic: 0,
  deep_archive: 2,
  full_dossier: 5,
};

export interface UserAttachmentPayload {
  name: string;
  mimeType: string;
  dataBase64: string;
  sizeBytes?: number;
}

export interface UserResearchContextInput {
  notes?: string;
  attachments?: UserAttachmentPayload[];
}

export type DocumentReadiness =
  | "ready"
  | "needs_apostille_or_reissue"
  | "needs_verification";

export interface AnalyzedDocumentItem {
  fileName: string;
  documentType: string;
  extractedFacts: string[];
  detectedPlace?: string;
  detectedYear?: string;
  detectedNationality?: string;
  archiveOrActRef?: string;
  legalReadiness: DocumentReadiness;
  assessment: string;
}

export type HypothesisVerdict =
  | "plausible"
  | "needs_archive_check"
  | "conflict_detected";

export interface HypothesisCheckItem {
  hypothesis: string;
  verdict: HypothesisVerdict;
  explanation: string;
}

export interface UserContextAnalysis {
  userNotesSummary?: string;
  documents: AnalyzedDocumentItem[];
  hypothesisChecks: HypothesisCheckItem[];
  extraSearchTerms: string[];
  extraPlaces: string[];
}

export const TIER_RANK: Record<ReportTier, number> = {
  locked: 0,
  basic: 1,
  deep_archive: 2,
  full_dossier: 3,
};

export function getUpgradeDeltaEur(
  currentTier: ReportTier,
  targetTier: PaidReportTier
): number {
  const currentPrice =
    currentTier === "locked" ? 0 : TIER_PRICE_EUR[currentTier];
  return Math.max(0, TIER_PRICE_EUR[targetTier] - currentPrice);
}

export type DeepResearchJobStatus =
  | "idle"
  | "queued"
  | "running"
  | "completed"
  | "failed";

export interface DeepResearchJobState {
  status: DeepResearchJobStatus;
  targetTier: PaidReportTier | null;
  progress: number;
  stageLabel: string;
  interactionId?: string;
  error?: string;
  startedAt?: number;
  completedAt?: number;
}

export interface DeepTownHistory {
  ancestorName: string;
  town: string;
  historicalNames: string;
  archiveInstitution: string;
  recordsStatus: string;
  citationUrl?: string;
}

export interface DeepArchiveFinding {
  id: string;
  country: CountryCode;
  title: string;
  category: string;
  summary: string;
  actionItem: string;
  sourceUrl?: string;
}

export interface PersonalizedArchiveLetter {
  id: string;
  country: CountryCode;
  targetAuthority: string;
  languageLabel: string;
  title: string;
  body: string;
}

export interface DeepArchiveAddon {
  engineUsed: string;
  generatedAt: number;
  summary: string;
  userContextAnalysis?: UserContextAnalysis;
  townHistories: DeepTownHistory[];
  deepFindings: DeepArchiveFinding[];
  personalizedLetters: PersonalizedArchiveLetter[];
}

export interface DossierPathwayAudit {
  country: CountryCode;
  programName: string;
  legalBasis: string;
  estimatedChance: ConfidenceLevel;
  languageRequirement: string;
  estimatedTimeline: string;
  keyBlockers: string[];
  requiredDocumentChain: string[];
}

export interface DossierRoadmapStep {
  phase: string;
  timeframe: string;
  title: string;
  details: string;
  priority: "critical" | "recommended";
}

export interface FullDossierAddon {
  engineUsed: string;
  generatedAt: number;
  legalVerdictSummary: string;
  pathwayAudits: DossierPathwayAudit[];
  roadmapSteps: DossierRoadmapStep[];
  expertWarnings: string[];
  citations: Array<{ title: string; url: string }>;
}

export interface TreeScanApiResponse {
  scanId: string;
  tier: ReportTier;
  unlocked: boolean;
  teaser: TreeScanTeaser;
  fullReport?: TreeScanFullReport;
  deepJob?: DeepResearchJobState;
  deepArchiveAddon?: DeepArchiveAddon;
  fullDossierAddon?: FullDossierAddon;
}

export interface TreeUnlockApiResponse {
  scanId: string;
  tier: PaidReportTier;
  unlocked: true;
  chargedEur: number;
  fullReport: TreeScanFullReport;
  deepJob: DeepResearchJobState;
  deepArchiveAddon?: DeepArchiveAddon;
  fullDossierAddon?: FullDossierAddon;
}

export interface TreeResearchStatusResponse {
  scanId: string;
  tier: ReportTier;
  deepJob: DeepResearchJobState;
  deepArchiveAddon?: DeepArchiveAddon;
  fullDossierAddon?: FullDossierAddon;
}

/** Legacy mock types kept for backward compatibility if referenced */
export interface MockRelativeMatch {
  id: string;
  country: CountryCode;
  city: Record<Locale, string>;
  era: string;
  relativeName: string;
  maskedName: string;
  relationLabel: Record<Locale, string>;
  linkedAncestorName: string;
  archiveSource: string;
  summary: Record<Locale, string>;
  citizenshipHint?: Record<Locale, string>;
}

export interface MockScanResult {
  matchedCountries: CountryCode[];
  totalRelatives: number;
  totalRecords: number;
  enteredPeopleCount: number;
  generationsFilled: number;
  surnamesAnalyzed: string[];
  matches: MockRelativeMatch[];
}

export function createInitialTree(): FamilyTreeState {
  return {
    self: {
      id: "self",
      generation: 0,
      relation: "self",
      firstName: "",
      lastName: "",
      middleName: "",
      birthPlace: "",
      birthYear: "",
    },
  };
}

export function getParentRelation(
  parentId: string,
  side: "m" | "f"
): PersonRelation {
  if (parentId === "self") {
    return side === "m" ? "mother" : "father";
  }
  if (parentId === "self.m") {
    return side === "m" ? "maternal_gm" : "maternal_gf";
  }
  if (parentId === "self.f") {
    return side === "m" ? "paternal_gm" : "paternal_gf";
  }
  return side === "m" ? "great_gm" : "great_gf";
}

export function addParentsToTree(
  tree: FamilyTreeState,
  nodeId: string
): FamilyTreeState {
  const node = tree[nodeId];
  if (!node || node.generation >= 3) return tree;

  const motherId = `${nodeId}.m`;
  const fatherId = `${nodeId}.f`;
  if (tree[motherId] && tree[fatherId]) return tree;

  const nextGen = (node.generation + 1) as TreeGeneration;

  return {
    ...tree,
    [motherId]: tree[motherId] ?? {
      id: motherId,
      generation: nextGen,
      relation: getParentRelation(nodeId, "m"),
      firstName: "",
      lastName: "",
      middleName: "",
      birthPlace: "",
      birthYear: "",
    },
    [fatherId]: tree[fatherId] ?? {
      id: fatherId,
      generation: nextGen,
      relation: getParentRelation(nodeId, "f"),
      firstName: "",
      lastName: "",
      middleName: "",
      birthPlace: "",
      birthYear: "",
    },
  };
}

export function removeParentsFromTree(
  tree: FamilyTreeState,
  nodeId: string
): FamilyTreeState {
  const prefix = `${nodeId}.`;
  const next: FamilyTreeState = {};
  for (const [key, person] of Object.entries(tree)) {
    if (!key.startsWith(prefix)) {
      next[key] = person;
    }
  }
  return next;
}

export function hasPersonAnyName(person: TreePerson): boolean {
  return Boolean(
    person.firstName.trim() ||
      person.lastName.trim() ||
      person.middleName.trim() ||
      person.birthPlace?.trim()
  );
}

export function formatPersonDisplayName(person: TreePerson): string {
  return [person.firstName.trim(), person.middleName.trim(), person.lastName.trim()]
    .filter(Boolean)
    .join(" ");
}

export function createExampleTree(locale: Locale): FamilyTreeState {
  if (locale === "ru") {
    return {
      self: {
        id: "self",
        generation: 0,
        relation: "self",
        firstName: "Алексей",
        lastName: "Соколов",
        middleName: "Сергеевич",
        birthPlace: "",
        birthYear: "",
      },
      "self.m": {
        id: "self.m",
        generation: 1,
        relation: "mother",
        firstName: "Елена",
        lastName: "Ковальская",
        middleName: "Ивановна",
        birthPlace: "Львов",
        birthYear: "1962",
      },
      "self.f": {
        id: "self.f",
        generation: 1,
        relation: "father",
        firstName: "Сергей",
        lastName: "Соколов",
        middleName: "Петрович",
        birthPlace: "Саратов",
        birthYear: "1960",
      },
      "self.m.m": {
        id: "self.m.m",
        generation: 2,
        relation: "maternal_gm",
        firstName: "Мария",
        lastName: "Ковальская",
        middleName: "Яновна",
        birthPlace: "Львов",
        birthYear: "1932",
      },
      "self.m.f": {
        id: "self.m.f",
        generation: 2,
        relation: "maternal_gf",
        firstName: "Иван",
        lastName: "Мельник",
        middleName: "Степанович",
        birthPlace: "Черновцы",
        birthYear: "1930",
      },
      "self.f.m": {
        id: "self.f.m",
        generation: 2,
        relation: "paternal_gm",
        firstName: "Анна",
        lastName: "Шнайдер",
        middleName: "Карловна",
        birthPlace: "Энгельс",
        birthYear: "1934",
      },
      "self.f.f": {
        id: "self.f.f",
        generation: 2,
        relation: "paternal_gf",
        firstName: "Пётр",
        lastName: "Соколов",
        middleName: "Николаевич",
        birthPlace: "Саратов",
        birthYear: "1931",
      },
    };
  }

  if (locale === "uk") {
    return {
      self: {
        id: "self",
        generation: 0,
        relation: "self",
        firstName: "Олексій",
        lastName: "Соколов",
        middleName: "Сергійович",
        birthPlace: "",
        birthYear: "",
      },
      "self.m": {
        id: "self.m",
        generation: 1,
        relation: "mother",
        firstName: "Олена",
        lastName: "Ковальська",
        middleName: "Іванівна",
        birthPlace: "Львів",
        birthYear: "1962",
      },
      "self.f": {
        id: "self.f",
        generation: 1,
        relation: "father",
        firstName: "Сергій",
        lastName: "Соколов",
        middleName: "Петрович",
        birthPlace: "Саратов",
        birthYear: "1960",
      },
      "self.m.m": {
        id: "self.m.m",
        generation: 2,
        relation: "maternal_gm",
        firstName: "Марія",
        lastName: "Ковальська",
        middleName: "Янівна",
        birthPlace: "Львів",
        birthYear: "1932",
      },
      "self.m.f": {
        id: "self.m.f",
        generation: 2,
        relation: "maternal_gf",
        firstName: "Іван",
        lastName: "Мельник",
        middleName: "Степанович",
        birthPlace: "Чернівці",
        birthYear: "1930",
      },
      "self.f.m": {
        id: "self.f.m",
        generation: 2,
        relation: "paternal_gm",
        firstName: "Ганна",
        lastName: "Шнайдер",
        middleName: "Карлівна",
        birthPlace: "Енгельс",
        birthYear: "1934",
      },
      "self.f.f": {
        id: "self.f.f",
        generation: 2,
        relation: "paternal_gf",
        firstName: "Петро",
        lastName: "Соколов",
        middleName: "Миколайович",
        birthPlace: "Саратов",
        birthYear: "1931",
      },
    };
  }

  return {
    self: {
      id: "self",
      generation: 0,
      relation: "self",
      firstName: "Alex",
      lastName: "Sokolov",
      middleName: "Sergeyevich",
      birthPlace: "",
      birthYear: "",
    },
    "self.m": {
      id: "self.m",
      generation: 1,
      relation: "mother",
      firstName: "Elena",
      lastName: "Kowalska",
      middleName: "Ivanovna",
      birthPlace: "Lviv",
      birthYear: "1962",
    },
    "self.f": {
      id: "self.f",
      generation: 1,
      relation: "father",
      firstName: "Sergey",
      lastName: "Sokolov",
      middleName: "Petrovich",
      birthPlace: "Saratov",
      birthYear: "1960",
    },
    "self.m.m": {
      id: "self.m.m",
      generation: 2,
      relation: "maternal_gm",
      firstName: "Maria",
      lastName: "Kowalska",
      middleName: "Janovna",
      birthPlace: "Lviv",
      birthYear: "1932",
    },
    "self.m.f": {
      id: "self.m.f",
      generation: 2,
      relation: "maternal_gf",
      firstName: "Ivan",
      lastName: "Melnik",
      middleName: "Stepanovich",
      birthPlace: "Chernivtsi",
      birthYear: "1930",
    },
    "self.f.m": {
      id: "self.f.m",
      generation: 2,
      relation: "paternal_gm",
      firstName: "Anna",
      lastName: "Schneider",
      middleName: "Karlovna",
      birthPlace: "Engels",
      birthYear: "1934",
    },
    "self.f.f": {
      id: "self.f.f",
      generation: 2,
      relation: "paternal_gf",
      firstName: "Pyotr",
      lastName: "Sokolov",
      middleName: "Nikolayevich",
      birthPlace: "Saratov",
      birthYear: "1931",
    },
  };
}
