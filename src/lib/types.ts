export type Locale = "en" | "ru" | "uk";

export type CountryCode =
  | "DE"
  | "IL"
  | "RO"
  | "PL"
  | "HU"
  | "BG"
  | "LT"
  | "LV"
  | "GR";

export type ConfidenceLevel = "high" | "medium" | "low";

export interface FamilyClues {
  germanRoots?: boolean;
  jewishRoots?: boolean;
  polishOrRomanianRoots?: boolean;
  sovietDeportationOrWwii?: boolean;
  alreadyIsraeliCitizen?: boolean;
}

export interface CandidateProfile {
  id: string;
  fullName: string;
  patronymic?: string;
  birthYear?: number;
  birthLocation?: string;
  source: "OpenList" | "WikiTree";
  matchType: "exact_name" | "surname_branch";
  detectedCountries: CountryCode[];
  url: string;
}

export interface SuggestedRegion {
  id: string;
  cityQuery: string;
  label: Record<Locale, string>;
  eraHint: string;
  country: CountryCode;
}

export interface LookupRequest {
  firstName: string;
  lastName: string;
  maidenSurname?: string;
  locale?: Locale;
}

export interface LookupResponse {
  query: {
    firstName: string;
    lastName: string;
    maidenSurname?: string;
  };
  candidates: CandidateProfile[];
  hasMultipleMatches: boolean;
  suggestedRegions: SuggestedRegion[];
  surnameSignals: SurnameSignal[];
  variantCount: number;
}

export interface ScanInput {
  firstName?: string;
  surnames: string[];
  birthplace?: string;
  birthYear?: number;
  selectedCandidate?: CandidateProfile | null;
  clues?: FamilyClues;
  locale?: Locale;
}

export interface SurnameVariantGroup {
  original: string;
  cyrillic: string;
  latinPrimary: string;
  variants: string[];
  dmSoundex: string;
}

export interface SurnameSignal {
  surname: string;
  origin: string;
  countries: CountryCode[];
  confidence: ConfidenceLevel;
  reason: Record<Locale, string>;
}

export interface GeocodeResult {
  query: string;
  displayName: string;
  lat: number;
  lon: number;
  source: "local" | "nominatim";
}

export interface HistoricalBorderMatch {
  id:
    | "RO_1918_1940"
    | "PL_1920_1939"
    | "DE_1918_1945"
    | "HU_KINGDOM"
    | "LT_1918_1940"
    | "LV_1918_1940"
    | "VOLGA_GERMAN_REGION"
    | "PALE_SETTLEMENT";
  country: CountryCode;
  isPrimaryCitizenshipBorder: boolean;
  era: string;
  color: string;
  name: Record<Locale, string>;
  note: Record<Locale, string>;
}

export interface OpenListRecord {
  pageId: number;
  title: string;
  birthDate?: string;
  birthPlace?: string;
  nationality?: string;
  sentence?: string;
  residence?: string;
  archiveRef?: string;
  detectedCountries: CountryCode[];
  url: string;
}

export interface OpenListSummary {
  totalFound: number;
  isEstimatePlus?: boolean;
  ethnicityMentions: number;
  detectedCountries: CountryCode[];
  records: OpenListRecord[];
}

export interface WikiTreeRecord {
  id: number;
  wikiId: string;
  shortName: string;
  birthDate?: string;
  deathDate?: string;
  birthLocation?: string;
  url: string;
}

export interface EligibilityPathway {
  id: string;
  country: CountryCode;
  isPrimaryFocus: boolean; // true for DE & IL, false for EU Bonus Radar
  confidence: ConfidenceLevel;
  score: number; // 0-100
  title: Record<Locale, string>;
  legalBasis: string;
  summary: Record<Locale, string>;
  deadline?: Record<Locale, string>;
  languageRequirement: Record<Locale, string>;
  blockers: Record<Locale, string[]>;
  requiredDocuments: Record<Locale, string[]>;
  nextSteps: Record<Locale, string[]>;
}

export interface DeepHuntLink {
  id: string;
  portal: string;
  countryFocus: CountryCode[];
  queryUsed: string;
  url: string;
  description: Record<Locale, string>;
}

export interface ArchiveLetterTemplate {
  id: string;
  title: Record<Locale, string>;
  targetAuthority: string;
  languageLabel: string;
  body: string;
}

export interface ScanTeaser {
  coordinates: GeocodeResult | null;
  borders: HistoricalBorderMatch[];
  matchedCountries: {
    country: CountryCode;
    confidence: ConfidenceLevel;
    topReason: Record<Locale, string>;
  }[];
  openListCount: number;
  openListEthnicityCount: number;
  wikiTreeCount: number;
  variantCount: number;
  pathwayCount: number;
  surnameSignalsCount: number;
}

export interface RedactedRecordPreview {
  maskedTitle: string;
  yearHint?: string;
  countryHint?: CountryCode;
  source: "OpenList" | "WikiTree";
}

export interface RedactedPreview {
  maskedRecords: RedactedRecordPreview[];
  pathwayHeadlines: {
    country: CountryCode;
    legalBasis: string;
    checklistItemCount: number;
    confidence: ConfidenceLevel;
  }[];
  lockedDeepLinksCount: number;
  lockedLettersCount: number;
}

export interface FullScanPayload {
  pathways: EligibilityPathway[];
  surnameSignals: SurnameSignal[];
  surnameVariants: SurnameVariantGroup[];
  openList: OpenListSummary;
  wikiTree: WikiTreeRecord[];
  deepLinks: DeepHuntLink[];
  archiveLetters: ArchiveLetterTemplate[];
}

export interface ScanApiResponse {
  scanId: string;
  hasInterestingFindings: boolean;
  unlocked: boolean;
  teaser: ScanTeaser;
  redactedPreview: RedactedPreview | null;
  fullPayload?: FullScanPayload;
}

export interface UnlockApiResponse {
  scanId: string;
  unlocked: true;
  fullPayload: FullScanPayload;
}
