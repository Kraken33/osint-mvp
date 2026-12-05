"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  Archive,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Download,
  ExternalLink,
  FileSearch2,
  FileText,
  GitBranch,
  Globe2,
  Link2,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Pencil,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
  X,
} from "lucide-react";
import { DeepReportSections } from "@/components/DeepReportSections";
import { DeepUpgradeView } from "@/components/DeepUpgradeView";
import {
  GenealogyTimelineSection,
  PassportCoverageHookCard,
  PathwaysBenefitsSection,
  RootsMapSection,
  SurnameCodeSection,
} from "@/components/FreeValueSections";
import { LocalhostPrefillButton } from "@/components/LocalhostPrefillButton";
import { trackEvent } from "@/lib/analytics/track";
import { ONBOARDING_TRANSLATIONS } from "@/lib/i18n/onboardingTranslations";
import { COUNTRY_META } from "@/lib/i18n/translations";
import { TREE_TRANSLATIONS } from "@/lib/i18n/treeTranslations";
import type {
  LavaCurrency,
  LavaPaymentMethod,
} from "@/lib/payments/lavaClient";
import { sanitizeExternalUrl } from "@/lib/security/urlSafety";
import { downloadTreeAsGedcom } from "@/lib/tree/gedcomExport";
import {
  hasPersonAnyName,
  type DeepArchiveAddon,
  type DeepResearchJobState,
  FamilyTreeState,
  FullDossierAddon,
  LeadMatchStrength,
  PaidReportTier,
  RealTreeLead,
  ReportTier,
  SourceTrustClass,
  TreeScanFullReport,
  TreeScanTeaser,
  UserIntent,
  UserResearchContextInput,
} from "@/lib/tree/treeTypes";
import type { CountryCode, Locale } from "@/lib/types";

interface RootsResultsViewProps {
  locale: Locale;
  scanId?: string;
  tree?: FamilyTreeState;
  tier: ReportTier;
  teaser: TreeScanTeaser;
  fullReport: TreeScanFullReport | null;
  deepJob: DeepResearchJobState;
  deepArchiveAddon: DeepArchiveAddon | null;
  fullDossierAddon: FullDossierAddon | null;
  unlocked: boolean;
  isUnlocking?: boolean;
  checkoutError?: string | null;
  onOpenUnlock: (preferredTier?: PaidReportTier) => void;
  onConfirmUnlock?: (
    targetTier: PaidReportTier,
    email: string,
    currency: LavaCurrency,
    paymentMethod: LavaPaymentMethod | undefined,
    userContext?: UserResearchContextInput
  ) => void;
  onRetryDeepResearch: () => void;
  onEditTree: () => void;
  onResetTree: () => void;
}

type ResultsScreenMode = "report" | "upgrade";
type FeedbackStep = "ask_found" | "found_yes" | "ask_docs";
type UpgradeEntryContext = "default" | "passports";

const VALID_TARGET_COUNTRIES = new Set<CountryCode>([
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

function parseTargetCountryParam(raw: string | null): CountryCode | undefined {
  if (!raw) return undefined;
  const upper = raw.toUpperCase() as CountryCode;
  return VALID_TARGET_COUNTRIES.has(upper) ? upper : undefined;
}

function readResultsRouteFromUrl(): {
  screenMode: ResultsScreenMode;
  hasDocs: boolean;
  upgradeContext: UpgradeEntryContext;
  targetCountry?: CountryCode;
  feedbackStep: FeedbackStep;
} {
  if (typeof window === "undefined") {
    return {
      screenMode: "report",
      hasDocs: false,
      upgradeContext: "default",
      feedbackStep: "ask_found",
    };
  }
  const params = new URLSearchParams(window.location.search);
  const view = params.get("view");
  const spotlight = params.get("spotlight");
  const fb = params.get("fb");
  return {
    screenMode: view === "upgrade" ? "upgrade" : "report",
    hasDocs: spotlight === "docs",
    upgradeContext: spotlight === "passports" ? "passports" : "default",
    targetCountry:
      spotlight === "passports"
        ? parseTargetCountryParam(params.get("country"))
        : undefined,
    feedbackStep:
      fb === "docs" ? "ask_docs" : fb === "yes" ? "found_yes" : "ask_found",
  };
}

function buildResultsRouteUrl(opts: {
  screenMode: ResultsScreenMode;
  hasDocs?: boolean;
  upgradeContext?: UpgradeEntryContext;
  targetCountry?: CountryCode;
  feedbackStep?: FeedbackStep;
}): string {
  const params = new URLSearchParams(window.location.search);
  if (opts.screenMode === "upgrade") {
    params.set("view", "upgrade");
    if (opts.upgradeContext === "passports") {
      params.set("spotlight", "passports");
      if (opts.targetCountry) params.set("country", opts.targetCountry);
      else params.delete("country");
    } else if (opts.hasDocs) {
      params.set("spotlight", "docs");
      params.delete("country");
    } else {
      params.delete("spotlight");
      params.delete("country");
    }
  } else {
    params.delete("view");
    params.delete("spotlight");
    params.delete("country");
  }
  if (opts.feedbackStep === "ask_docs") {
    params.set("fb", "docs");
  } else if (opts.feedbackStep === "found_yes") {
    params.set("fb", "yes");
  } else if (opts.feedbackStep === "ask_found") {
    params.delete("fb");
  }
  const qs = params.toString();
  return qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
}

const STRENGTH_BADGE_STYLES: Record<LeadMatchStrength, string> = {
  exact_lead: "border-[#2A6F4E]/40 bg-[#EEF7F2] text-[#1E4F38]",
  branch_lead: "border-[#B8873B]/40 bg-[#FDF8EE] text-[#7A541C]",
  archive_record: "border-stone-300 bg-[#F8F7F4] text-slate-700",
};

const SOURCE_CLASS_META: Record<
  SourceTrustClass,
  { style: string; label: Record<Locale, string> }
> = {
  A: {
    style: "border-[#2A6F4E]/40 bg-[#EEF7F2] text-[#1E4F38]",
    label: {
      ru: "Класс A • Офиц. архив",
      uk: "Клас A • Офіц. архів",
      en: "Class A • Official Archive",
    },
  },
  B: {
    style: "border-[#B8873B]/40 bg-[#FDF8EE] text-[#7A541C]",
    label: {
      ru: "Класс B • Архивный индекс",
      uk: "Клас B • Архівний індекс",
      en: "Class B • Curated Index",
    },
  },
  C: {
    style: "border-stone-300 bg-[#F8F7F4] text-slate-600",
    label: {
      ru: "Класс C • Наводка",
      uk: "Клас C • Наводка",
      en: "Class C • Community Lead",
    },
  },
};

const LOCKED_PORTAL_PREVIEWS: Array<{
  id: string;
  deepLinkId: string;
  portal: string;
  queryMode: "latin" | "cyrillic" | "dm";
  description: Record<Locale, string>;
}> = [
  {
    id: "locked-arolsen",
    deepLinkId: "arolsen_archives",
    portal: "Arolsen Archives",
    queryMode: "latin",
    description: {
      ru: "Картотеки депортаций, эвакуации и принудительных работ в Европе 1939–1950.",
      uk: "Картотеки депортацій, евакуації та примусових робіт у Європі 1939–1950.",
      en: "WWII deportation, displaced-person & forced-labor registries across Europe.",
    },
  },
  {
    id: "locked-yadvashem",
    deepLinkId: "yad_vashem",
    portal: "Yad Vashem",
    queryMode: "latin",
    description: {
      ru: "Листы свидетельских показаний и списки эвакуации 1941–1945.",
      uk: "Аркуші свідчень та списки евакуації 1941–1945.",
      en: "Pages of Testimony & WWII evacuation rolls.",
    },
  },
  {
    id: "locked-jewishgen",
    deepLinkId: "jewishgen",
    portal: "JewishGen",
    queryMode: "dm",
    description: {
      ru: "Метрические книги и списки ЧГК с фонетическим кодом Daitch-Mokotoff.",
      uk: "Метричні книги й списки НДК з фонетичним кодом Daitch-Mokotoff.",
      en: "Eastern European vital books & lists matched by Daitch-Mokotoff code.",
    },
  },
  {
    id: "locked-yandex",
    deepLinkId: "yandex_archive",
    portal: "Яндекс Поиск по архивам",
    queryMode: "cyrillic",
    description: {
      ru: "Полнотекстовый поиск по оцифрованным рукописным метрикам и переписям.",
      uk: "Повнотекстовий пошук по оцифрованих рукописних метриках і переписах.",
      en: "Full-text handwriting search across millions of digitized metric books.",
    },
  },
  {
    id: "locked-compgen",
    deepLinkId: "compgen_1890",
    portal: "CompGen 1890",
    queryMode: "latin",
    description: {
      ru: "Историческая карта фамилии по округам Германии и Пруссии 1890 г.",
      uk: "Історична карта прізвища по округах Німеччини й Пруссії 1890 р.",
      en: "1890 German Empire surname density map to pinpoint ancestral districts.",
    },
  },
  {
    id: "locked-pamyat",
    deepLinkId: "pamyat_naroda",
    portal: "Память Народа",
    queryMode: "cyrillic",
    description: {
      ru: "Военные карточки 1941–1945 с графой «национальность» и местом рождения.",
      uk: "Військові картки 1941–1945 з графою «національність» і місцем народження.",
      en: "WWII military service cards with Soviet nationality & exact home villages.",
    },
  },
  {
    id: "locked-familio",
    deepLinkId: "familio_search",
    portal: "Familio + Указатель метрик",
    queryMode: "cyrillic",
    description: {
      ru: "Исчезнувшие деревни, приходы и сводная карта оцифрованных архивов.",
      uk: "Зниклі села, парафії та зведена карта оцифрованих архівів.",
      en: "Vanished villages, parishes & regional metric-book archive directory.",
    },
  },
];

export function RootsResultsView({
  locale,
  scanId,
  tree,
  tier,
  teaser,
  fullReport,
  deepJob,
  deepArchiveAddon,
  fullDossierAddon,
  unlocked,
  isUnlocking = false,
  checkoutError = null,
  onOpenUnlock,
  onConfirmUnlock,
  onRetryDeepResearch,
  onEditTree,
  onResetTree,
}: RootsResultsViewProps) {
  const t = TREE_TRANSLATIONS[locale].results;
  const ot = ONBOARDING_TRANSLATIONS[locale];
  const fv = ot.freeValue;
  const fb = ot.feedbackBridge;

  const intent: UserIntent =
    fullReport?.intent ?? teaser.intent ?? "citizenship";
  const isGenealogy = intent === "genealogy";
  const isQuickMode = (fullReport?.entryMode ?? teaser.entryMode) === "quick";
  const filledTreePeopleCount = tree
    ? Object.values(tree).filter(hasPersonAnyName).length
    : 0;
  const canDownloadTree = Boolean(
    tree && !isQuickMode && filledTreePeopleCount >= 3
  );
  const isPaidTier = tier === "deep_archive" || tier === "full_dossier";
  const isJobActive =
    deepJob.status === "queued" || deepJob.status === "running";

  const [linkCopied, setLinkCopied] = useState(false);
  const [expandedLeadsScanKey, setExpandedLeadsScanKey] = useState<string | null>(
    null
  );
  const [extraLeadsState, setExtraLeadsState] = useState<{
    scanKey: string;
    leads: RealTreeLead[];
  }>({ scanKey: "", leads: [] });
  const [isLoadingMoreLeads, setIsLoadingMoreLeads] = useState(false);
  const limitDialogRef = useRef<HTMLDialogElement | null>(null);
  const limitDialogTitleId = useId();
  const [screenMode, setScreenMode] = useState<ResultsScreenMode>("report");
  const [feedbackStep, setFeedbackStep] = useState<FeedbackStep>("ask_found");
  const [hasDocsOrGuesses, setHasDocsOrGuesses] = useState(false);
  const [upgradeContext, setUpgradeContext] =
    useState<UpgradeEntryContext>("default");
  const [upgradeTargetCountry, setUpgradeTargetCountry] = useState<
    CountryCode | undefined
  >(undefined);
  const [upgradePreferredTier, setUpgradePreferredTier] =
    useState<PaidReportTier>(
      !isGenealogy && tier === "basic" ? "full_dossier" : "deep_archive"
    );
  const resultsHistoryDepthRef = useRef(0);

  // Sync DeepUpgradeView (?view=upgrade) and feedback step (?fb=...) with URL & browser Back/Forward
  useEffect(() => {
    const syncFromUrl = () => {
      const next = readResultsRouteFromUrl();
      setScreenMode(next.screenMode);
      setHasDocsOrGuesses(next.hasDocs);
      setUpgradeContext(next.upgradeContext);
      setUpgradeTargetCountry(next.targetCountry);
      setFeedbackStep(next.feedbackStep);
    };
    syncFromUrl();

    const onPopState = () => {
      resultsHistoryDepthRef.current = Math.max(
        0,
        resultsHistoryDepthRef.current - 1
      );
      syncFromUrl();
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Safari fallback for <dialog closedby="any"> light-dismiss (modern-web-guidance)
  useEffect(() => {
    const dialog = limitDialogRef.current;
    if (!dialog) return;
    if (
      typeof HTMLDialogElement === "undefined" ||
      "closedBy" in HTMLDialogElement.prototype
    ) {
      return;
    }

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, [screenMode]);

  const navigateFeedbackStep = (nextFb: FeedbackStep) => {
    if (typeof window !== "undefined") {
      const nextUrl = buildResultsRouteUrl({
        screenMode: "report",
        feedbackStep: nextFb,
      });
      const currentUrl = `${window.location.pathname}${window.location.search}`;
      if (nextUrl !== currentUrl) {
        window.history.pushState(null, "", nextUrl);
        resultsHistoryDepthRef.current += 1;
      }
    }
    setFeedbackStep(nextFb);
  };

  const navigateBackFromUpgrade = () => {
    if (typeof window !== "undefined" && resultsHistoryDepthRef.current > 0) {
      window.history.back();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (typeof window !== "undefined") {
      window.history.replaceState(
        null,
        "",
        buildResultsRouteUrl({ screenMode: "report" })
      );
    }
    setScreenMode("report");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Free report inline email save state
  const saveEmailInputId = useId();
  const saveEmailHintId = useId();
  const saveEmailErrorId = useId();
  const [showEmailSave, setShowEmailSave] = useState(false);
  const [saveEmail, setSaveEmail] = useState("");
  const [saveEmailStatus, setSaveEmailStatus] = useState<
    "idle" | "sending" | "sent"
  >("idle");
  const [saveEmailError, setSaveEmailError] = useState<string | null>(null);

  // Track when the bottom decision bridge actually enters the viewport
  const bridgeRef = useRef<HTMLDivElement | null>(null);
  const bridgeViewedRef = useRef(false);

  useEffect(() => {
    if (isPaidTier || isJobActive || screenMode !== "report") return;
    const node = bridgeRef.current;
    if (!node || bridgeViewedRef.current) return;
    if (typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting) && !bridgeViewedRef.current) {
          bridgeViewedRef.current = true;
          trackEvent("results_bridge_viewed", {
            locale,
            scanId,
            intent,
            leadsCount: teaser.totalLeads,
          });
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [isPaidTier, isJobActive, screenMode, locale, scanId, intent, teaser.totalLeads]);

  // Track when a paid Deep Research report is viewed in its completed state
  const readyViewedRef = useRef(false);
  useEffect(() => {
    if (
      !isPaidTier ||
      deepJob.status !== "completed" ||
      readyViewedRef.current
    ) {
      return;
    }
    readyViewedRef.current = true;
    trackEvent("deep_report_ready_viewed", {
      locale,
      scanId,
      tier,
      intent,
    });
  }, [isPaidTier, deepJob.status, locale, scanId, tier, intent]);

  const handleSendFreeReportEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanId) return;
    const trimmed = saveEmail.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setSaveEmailError(fv.emailSaveInvalid);
      return;
    }
    setSaveEmailError(null);
    setSaveEmailStatus("sending");
    try {
      const res = await fetch("/api/report-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scanId, email: trimmed, locale }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setSaveEmailStatus("idle");
        setSaveEmailError(data.error || fv.emailSaveInvalid);
        return;
      }
      setSaveEmailStatus("sent");
      trackEvent("free_report_emailed", { locale, scanId, intent });
    } catch {
      setSaveEmailStatus("idle");
      setSaveEmailError(fv.emailSaveInvalid);
    }
  };

  const openInlineUpgrade = (opts: {
    hasDocs: boolean;
    preferred?: PaidReportTier;
    context?: UpgradeEntryContext;
    targetCountry?: CountryCode;
  }) => {
    const nextContext: UpgradeEntryContext = opts.context ?? "default";
    const nextTargetCountry =
      nextContext === "passports" ? opts.targetCountry : undefined;
    setHasDocsOrGuesses(opts.hasDocs);
    setUpgradeContext(nextContext);
    setUpgradeTargetCountry(nextTargetCountry);
    const smartDefault: PaidReportTier =
      tier === "deep_archive"
        ? "full_dossier"
        : !isGenealogy
          ? "full_dossier"
          : "deep_archive";
    setUpgradePreferredTier(opts.preferred ?? smartDefault);
    if (typeof window !== "undefined") {
      const nextUrl = buildResultsRouteUrl({
        screenMode: "upgrade",
        hasDocs: opts.hasDocs,
        upgradeContext: nextContext,
        targetCountry: nextTargetCountry,
      });
      const currentUrl = `${window.location.pathname}${window.location.search}`;
      if (nextUrl !== currentUrl) {
        window.history.pushState(null, "", nextUrl);
        resultsHistoryDepthRef.current += 1;
      }
    }
    setScreenMode("upgrade");
    trackEvent("packages_screen_viewed", {
      locale,
      scanId,
      intent,
      spotlight:
        nextContext === "passports"
          ? "passports"
          : opts.hasDocs
            ? "docs"
            : "archives",
      country: nextTargetCountry,
      currentTier: tier,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLockedPortalUpgrade = (portalTag: string) => {
    trackEvent("locked_portal_clicked", {
      locale,
      scanId,
      intent,
      portal: portalTag,
    });
    if (onConfirmUnlock) {
      openInlineUpgrade({
        hasDocs: false,
        preferred: "deep_archive",
      });
    } else {
      onOpenUnlock("deep_archive");
    }
  };

  const handleCopyReportLink = async () => {
    if (!scanId) return;
    try {
      const shareUrl = `${window.location.origin}/report/${scanId}`;
      await navigator.clipboard.writeText(shareUrl);
      setLinkCopied(true);
      trackEvent("report_link_copied", { locale, scanId, tier });
      window.setTimeout(() => setLinkCopied(false), 2200);
    } catch {
      // Clipboard blocked
    }
  };

  // Dedicated In-App Deep Research Packages & Inline Checkout Screen
  if (screenMode === "upgrade" && onConfirmUnlock) {
    return (
      <DeepUpgradeView
        locale={locale}
        scanId={scanId}
        intent={intent}
        hasDocsOrGuesses={hasDocsOrGuesses}
        entryContext={upgradeContext}
        targetCountry={upgradeTargetCountry}
        currentTier={tier}
        initialSelectedTier={upgradePreferredTier}
        teaser={teaser}
        gapAnalysis={fullReport?.gapAnalysis}
        recommendedDeepActions={fullReport?.recommendedDeepActions}
        isUnlocking={isUnlocking}
        checkoutError={checkoutError}
        onBackToReport={navigateBackFromUpgrade}
        onConfirmUnlock={onConfirmUnlock}
      />
    );
  }

  const hasFindings =
    teaser.totalLeads > 0 ||
    teaser.borderMatchesCount > 0 ||
    (fullReport?.archiveGuides.length ?? 0) > 0 ||
    (fullReport?.freePathwayPreviews?.length ?? 0) > 0 ||
    (fullReport?.surnameSignals.length ?? 0) > 0;

  const countriesReadable = teaser.matchedCountries
    .map((c) => COUNTRY_META[c].names[locale])
    .join(", ");

  const INITIAL_VISIBLE_LEADS = 3;
  const FREE_EXPANDED_LEADS_LIMIT = 10;
  const currentLeadsScanKey = scanId ?? "__local__";
  const hasExpandedOnce = expandedLeadsScanKey === currentLeadsScanKey;
  const extraLeadsForScan =
    extraLeadsState.scanKey === currentLeadsScanKey
      ? extraLeadsState.leads
      : [];
  const allOpenLeads = fullReport
    ? [...fullReport.leads, ...extraLeadsForScan]
    : [];
  const visibleLeadCap = isPaidTier
    ? hasExpandedOnce
      ? allOpenLeads.length
      : INITIAL_VISIBLE_LEADS
    : hasExpandedOnce
      ? FREE_EXPANDED_LEADS_LIMIT
      : INITIAL_VISIBLE_LEADS;
  const shownOpenLeadsCount = Math.min(allOpenLeads.length, visibleLeadCap);
  const totalOpenMatches = Math.max(
    fullReport?.totalOpenArchiveMatches ?? 0,
    allOpenLeads.length
  );
  const totalOpenMatchesPlus = Boolean(fullReport?.totalOpenArchiveMatchesPlus);
  const numberLocale = locale === "en" ? "en-US" : "ru-RU";
  const formattedTotalMatches = `${totalOpenMatches.toLocaleString(numberLocale)}${
    totalOpenMatchesPlus ? "+" : ""
  }`;
  const formatArchiveRecordWord = (count: number, hasPlus: boolean): string => {
    if (locale === "en") return count === 1 && !hasPlus ? "record" : "records";
    if (hasPlus) return locale === "uk" ? "записів" : "записей";
    const mod10 = count % 10;
    const mod100 = count % 100;
    if (locale === "uk") {
      if (mod10 === 1 && mod100 !== 11) return "запис";
      if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "записи";
      return "записів";
    }
    if (mod10 === 1 && mod100 !== 11) return "запись";
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "записи";
    return "записей";
  };
  const formattedMatchesWithUnit = `${formattedTotalMatches} ${formatArchiveRecordWord(
    totalOpenMatches,
    totalOpenMatchesPlus
  )}`;
  const openArchiveStats = fullReport?.openArchiveStats ?? [];
  const rawExecutiveSummary = fullReport?.executiveSummary?.trim() ?? "";
  const isStaleCountSummary =
    openArchiveStats.length > 0 &&
    /найдено\s+\d+\s+реальных\s+записей|знайдено\s+\d+\s+реальних\s+записів|found\s+\d+\s+real\s+leads/i.test(
      rawExecutiveSummary
    );
  const displayExecutiveSummary =
    !isStaleCountSummary && rawExecutiveSummary
      ? rawExecutiveSummary
      : hasFindings && countriesReadable
        ? t.foundSubtitle(countriesReadable)
        : t.noLeadsSubtitle;
  const remainingMatchesCount = Math.max(
    0,
    totalOpenMatches - shownOpenLeadsCount
  );
  const formattedRemainingMatches = `${remainingMatchesCount.toLocaleString(
    numberLocale
  )}${totalOpenMatchesPlus ? "+" : ""}`;

  const canExpandFirstClick =
    !hasExpandedOnce &&
    (allOpenLeads.length > INITIAL_VISIBLE_LEADS ||
      totalOpenMatches > INITIAL_VISIBLE_LEADS);
  const hasMoreBeyondFreeLimit =
    !isPaidTier &&
    hasExpandedOnce &&
    (totalOpenMatches > shownOpenLeadsCount ||
      allOpenLeads.length > shownOpenLeadsCount);
  const firstClickPreviewAddCount = Math.max(
    1,
    Math.min(
      FREE_EXPANDED_LEADS_LIMIT - INITIAL_VISIBLE_LEADS,
      totalOpenMatches - INITIAL_VISIBLE_LEADS
    )
  );

  const handleOpenLeadsShowMore = async () => {
    if (isPaidTier) {
      setExpandedLeadsScanKey(hasExpandedOnce ? null : currentLeadsScanKey);
      return;
    }

    if (!hasExpandedOnce) {
      setExpandedLeadsScanKey(currentLeadsScanKey);
      trackEvent("open_leads_load_more", {
        locale,
        scanId,
        intent,
        clickNumber: 1,
        totalMatches: totalOpenMatches,
      });

      const missingToCap = FREE_EXPANDED_LEADS_LIMIT - allOpenLeads.length;
      if (
        missingToCap > 0 &&
        totalOpenMatches > allOpenLeads.length &&
        scanId &&
        !isLoadingMoreLeads
      ) {
        setIsLoadingMoreLeads(true);
        try {
          const res = await fetch("/api/archive-more", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              scanId,
              locale,
              limit: missingToCap,
              existingUrls: allOpenLeads.map((l) => l.sourceUrl),
            }),
          });
          if (res.ok) {
            const data = (await res.json()) as { leads?: RealTreeLead[] };
            const incoming = Array.isArray(data.leads) ? data.leads : [];
            if (incoming.length > 0) {
              setExtraLeadsState((prev) => {
                const base =
                  prev.scanKey === currentLeadsScanKey ? prev.leads : [];
                const seen = new Set(
                  [...allOpenLeads, ...base].map((l) =>
                    l.sourceUrl.toLowerCase()
                  )
                );
                const merged = [...base];
                for (const item of incoming) {
                  const key = item.sourceUrl.toLowerCase();
                  if (seen.has(key)) continue;
                  seen.add(key);
                  merged.push(item);
                }
                return { scanKey: currentLeadsScanKey, leads: merged };
              });
            }
          }
        } catch {
          // Graceful fallback: already-loaded leads remain visible
        } finally {
          setIsLoadingMoreLeads(false);
        }
      }
      return;
    }

    // 2nd click on free tier -> open native <dialog> Usage Limit Paywall
    trackEvent("archive_limit_dialog_opened", {
      locale,
      scanId,
      intent,
      shownCount: shownOpenLeadsCount,
      totalMatches: totalOpenMatches,
    });
    limitDialogRef.current?.showModal();
  };

  const freeDeepLinkIds = new Set(
    (fullReport?.deepLinks ?? []).map((l) => l.id)
  );
  const lockedPortalItems = LOCKED_PORTAL_PREVIEWS.filter(
    (item) => !freeDeepLinkIds.has(item.deepLinkId)
  );
  const primarySurnameVariant = fullReport?.surnameVariants?.[0];
  const fallbackPreviewSurname =
    teaser.surnamesAnalyzed[0] ||
    (locale === "en" ? "Kowalski" : "Ковальский");
  const lockedLatinPreview =
    primarySurnameVariant?.latinPrimary || fallbackPreviewSurname;
  const lockedCyrillicPreview =
    primarySurnameVariant?.cyrillic || fallbackPreviewSurname;
  const lockedDmPreview = primarySurnameVariant?.dmSoundex
    ? `DM: ${primarySurnameVariant.dmSoundex}`
    : lockedLatinPreview;

  const manualFallbackLinks = (() => {
    const base = [...(fullReport?.deepLinks ?? [])];
    if (
      lockedLatinPreview &&
      !base.some((l) => l.id === "compgen_meta" || l.id === "compgen_1890")
    ) {
      base.push({
        id: "compgen_meta",
        portal: "CompGen Meta-Suche (DE)",
        countryFocus: ["DE", "PL"],
        queryUsed: lockedLatinPreview,
        url: `https://meta.genealogy.net/search?lastname=${encodeURIComponent(
          lockedLatinPreview
        )}`,
        description: {
          ru: "Метапоиск по немецким базам GEDBAS, OFB и спискам потерь 1914–1918.",
          uk: "Метапошук по німецьких базах GEDBAS, OFB та списках втрат 1914–1918.",
          en: "Meta-search across German GEDBAS, OFB & WWI casualty lists.",
        },
      });
    }
    return base;
  })();

  return (
    <section className="space-y-6">
      {/* 1. PAID DEEP RESEARCH SECTIONS (only shown when user ALREADY paid or job is running) */}
      {(isPaidTier || isJobActive || deepJob.status === "failed") &&
        unlocked &&
        fullReport && (
          <DeepReportSections
            locale={locale}
            tier={tier}
            gapAnalysis={fullReport.gapAnalysis}
            recommendedDeepActions={fullReport.recommendedDeepActions}
            deepJob={deepJob}
            deepArchiveAddon={deepArchiveAddon}
            fullDossierAddon={fullDossierAddon}
            hideFreeUpsell
            onOpenUpgrade={(pref) => {
              if (onConfirmUnlock) {
                openInlineUpgrade({ hasDocs: false, preferred: pref });
              } else {
                onOpenUnlock(pref);
              }
            }}
            onRetryDeepResearch={onRetryDeepResearch}
          />
        )}

      {/* 2. FREE VALUE-FIRST SUMMARY HEADER */}
      <div className="rounded-2xl border border-[#2A6F4E]/30 bg-white p-5 shadow-lg shadow-stone-900/5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2A6F4E]/30 bg-[#EEF7F2] px-3 py-1 text-xs font-bold tracking-wider text-[#2A6F4E]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {hasFindings ? t.foundBadge : t.noLeadsBadge}
            </span>
            {teaser.usedAiSynthesis && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#172B4D]/20 bg-[#172B4D]/5 px-2.5 py-1 text-[11px] font-semibold text-[#172B4D]">
                <ShieldCheck
                  className="h-3.5 w-3.5 text-[#2A6F4E]"
                  aria-hidden="true"
                />
                {t.aiVerifiedBadge}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500">
              {isGenealogy
                ? t.analyzedSummary(
                    teaser.enteredPeopleCount,
                    teaser.generationsFilled
                  )
                : locale === "ru"
                  ? `Проверено: ${teaser.enteredPeopleCount} чел.`
                  : locale === "uk"
                    ? `Перевірено: ${teaser.enteredPeopleCount} осіб`
                    : `Analyzed: ${teaser.enteredPeopleCount} ${teaser.enteredPeopleCount === 1 ? "person" : "people"}`}
            </span>
            {scanId && (
              <>
                <button
                  type="button"
                  onClick={handleCopyReportLink}
                  className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-[#F8F7F4] px-2.5 py-1 text-[11px] font-semibold text-[#172B4D] transition hover:border-[#172B4D] hover:bg-white print:hidden"
                >
                  {linkCopied ? (
                    <>
                      <Check
                        className="h-3 w-3 text-[#2A6F4E]"
                        aria-hidden="true"
                      />
                      <span>
                        {locale === "ru"
                          ? "Ссылка скопирована"
                          : locale === "uk"
                            ? "Посилання скопійовано"
                            : "Link copied"}
                      </span>
                    </>
                  ) : (
                    <>
                      <Link2 className="h-3 w-3" aria-hidden="true" />
                      <span>
                        {locale === "ru"
                          ? "Ссылка на отчёт"
                          : locale === "uk"
                            ? "Посилання на звіт"
                            : "Saved report link"}
                      </span>
                    </>
                  )}
                </button>
                {!isPaidTier && (
                  <button
                    type="button"
                    aria-expanded={showEmailSave}
                    onClick={() => setShowEmailSave((prev) => !prev)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#2A6F4E]/35 bg-[#EEF7F2] px-2.5 py-1 text-[11px] font-semibold text-[#1E4F38] transition hover:border-[#2A6F4E] hover:bg-white print:hidden"
                  >
                    <Mail className="h-3 w-3" aria-hidden="true" />
                    <span>{fv.emailSaveToggleBtn}</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {/* Optional Free Report Email Capture Box */}
        {scanId && !isPaidTier && showEmailSave && (
          <form
            onSubmit={handleSendFreeReportEmail}
            noValidate
            className="mb-4 rounded-xl border border-[#2A6F4E]/30 bg-[#EEF7F2]/60 p-3.5 print:hidden"
          >
            {saveEmailStatus === "sent" ? (
              <div
                role="status"
                className="flex items-center gap-2 text-xs font-semibold text-[#1E4F38]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{fv.emailSaveSuccess}</span>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <label
                      htmlFor={saveEmailInputId}
                      className="block text-xs font-bold text-[#172B4D]"
                    >
                      {fv.emailSaveHeading}
                    </label>
                    <p
                      id={saveEmailHintId}
                      className="mt-0.5 text-[11px] text-slate-600"
                    >
                      {fv.emailSaveHint}
                    </p>
                  </div>
                  <LocalhostPrefillButton
                    onPrefill={() => {
                      setSaveEmail("test@rootsradar.cc");
                      setSaveEmailError(null);
                    }}
                  />
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    id={saveEmailInputId}
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    value={saveEmail}
                    aria-invalid={saveEmailError ? "true" : "false"}
                    aria-describedby={
                      saveEmailError
                        ? `${saveEmailHintId} ${saveEmailErrorId}`
                        : saveEmailHintId
                    }
                    onChange={(e) => {
                      setSaveEmail(e.target.value);
                      if (saveEmailError) setSaveEmailError(null);
                    }}
                    placeholder={fv.emailSavePlaceholder}
                    className={`roots-input min-h-10 flex-1 rounded-lg border bg-white px-3 py-2 text-sm text-[#172B4D] placeholder-slate-400 focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#172B4D]/15 ${
                      saveEmailError ? "border-rose-500" : "border-stone-300"
                    }`}
                  />
                  <button
                    type="submit"
                    disabled={saveEmailStatus === "sending"}
                    className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#172B4D] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1E3A68] disabled:opacity-60"
                  >
                    {saveEmailStatus === "sending" ? (
                      <>
                        <Loader2
                          className="h-3.5 w-3.5 animate-spin"
                          aria-hidden="true"
                        />
                        <span>{fv.emailSaveSendingBtn}</span>
                      </>
                    ) : (
                      <>
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{fv.emailSaveSubmitBtn}</span>
                      </>
                    )}
                  </button>
                </div>
                {saveEmailError && (
                  <p
                    id={saveEmailErrorId}
                    role="alert"
                    className="text-xs font-medium text-rose-700"
                  >
                    {saveEmailError}
                  </p>
                )}
              </div>
            )}
          </form>
        )}

        <h2 className="text-xl font-extrabold text-[#172B4D] sm:text-2xl">
          {isGenealogy
            ? locale === "ru"
              ? "Вот что удалось узнать об истории вашей семьи и корнях"
              : locale === "uk"
                ? "Ось що вдалося дізнатися про історію вашої родини"
                : "Here is what we uncovered about your family history & roots"
            : hasFindings
              ? t.foundTitle
              : t.noLeadsTitle}
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-slate-700">
          {displayExecutiveSummary}
        </p>

        {fullReport?.familyStory && (
          <p className="mt-2.5 rounded-xl border border-[#B8873B]/25 bg-[#FDF8EE]/70 px-4 py-3 text-xs leading-relaxed text-[#5C4115] sm:text-sm">
            {fullReport.familyStory}
          </p>
        )}

        {/* Country Flag Pills */}
        {teaser.matchedCountries.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {teaser.matchedCountries.map((code) => {
              const meta = COUNTRY_META[code];
              return (
                <span
                  key={code}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold sm:text-sm ${meta.accent}`}
                >
                  <span>{meta.flag}</span>
                  <span>{meta.names[locale]}</span>
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* 3+. CORE REPORT SECTIONS IN HIGH-CONVERSION ORDER */}
      {unlocked && fullReport && (
        <>
          {/* 3. UNIFIED OPEN-ARCHIVE RECORDS (real total counter + 3 -> 10 -> Usage Limit dialog) */}
          {allOpenLeads.length > 0 && (
            <div className="space-y-3.5">
              <div className="space-y-2">
                <h3 className="flex flex-wrap items-center gap-2 text-base font-bold text-[#172B4D] sm:text-lg">
                  <Archive className="h-4 w-4 text-[#2A6F4E]" aria-hidden="true" />
                  <span>
                    {openArchiveStats.length > 0
                      ? fv.openMatchesHeading(formattedMatchesWithUnit)
                      : t.leadsSectionTitle}
                  </span>
                  {openArchiveStats.length === 0 && (
                    <span className="rounded-full border border-stone-200 bg-stone-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-600">
                      {allOpenLeads.length}
                    </span>
                  )}
                </h3>

                {openArchiveStats.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {openArchiveStats.map((stat) => (
                      <span
                        key={stat.sourceId}
                        className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 shadow-2xs"
                      >
                        <span>{stat.sourceName}</span>
                        <span className="font-mono font-bold text-[#172B4D]">
                          {stat.totalFound.toLocaleString(numberLocale)}
                          {stat.isEstimatePlus ? "+" : ""}
                        </span>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {allOpenLeads.map((lead, idx) => {
                  const meta = COUNTRY_META[lead.country];
                  const isCollapsedLead = idx >= visibleLeadCap;
                  return (
                    <article
                      key={lead.id}
                      className={`${
                        isCollapsedLead ? "hidden print:flex" : "flex"
                      } flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-sm`}
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.accent}`}
                            >
                              {meta.flag} {meta.names[locale]}
                            </span>
                            <span
                              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${STRENGTH_BADGE_STYLES[lead.matchStrength]}`}
                            >
                              {t.matchStrengthLabels[lead.matchStrength]}
                            </span>
                            {lead.sourceClass && (
                              <span
                                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold ${SOURCE_CLASS_META[lead.sourceClass].style}`}
                              >
                                {SOURCE_CLASS_META[lead.sourceClass].label[locale]}
                              </span>
                            )}
                          </div>
                          <span className="rounded-md border border-stone-200 bg-[#F8F7F4] px-2 py-0.5 font-mono text-xs font-medium text-[#172B4D]">
                            {lead.era}
                          </span>
                        </div>

                        <h4 className="mt-3 text-base font-bold text-[#172B4D]">
                          {lead.title}
                        </h4>
                        <p className="mt-0.5 text-xs font-semibold text-[#2A6F4E]">
                          {lead.relationNote}
                        </p>

                        <div className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-600">
                          <MapPin
                            className="h-3.5 w-3.5 shrink-0 text-slate-400"
                            aria-hidden="true"
                          />
                          <span>{lead.location}</span>
                        </div>

                        <p className="mt-3 text-xs leading-relaxed text-slate-600 sm:text-sm">
                          {lead.summary}
                        </p>
                      </div>

                      <div className="mt-4 space-y-2 border-t border-stone-200 pt-3 text-xs">
                        <div className="flex items-start gap-2 text-slate-600">
                          <GitBranch
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2A6F4E]"
                            aria-hidden="true"
                          />
                          <span>
                            <strong className="text-[#172B4D]">
                              {t.linkedAncestorLabel}:{" "}
                            </strong>
                            {lead.linkedAncestorName}
                          </span>
                        </div>

                        {lead.nationality && (
                          <div className="flex items-start gap-2 text-slate-600">
                            <Sparkles
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B8873B]"
                              aria-hidden="true"
                            />
                            <span>
                              <strong className="text-[#172B4D]">
                                {t.nationalityLabel}:{" "}
                              </strong>
                              {lead.nationality}
                            </span>
                          </div>
                        )}

                        {lead.archiveRef && (
                          <div className="flex items-start gap-2 text-slate-600">
                            <FileText
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#172B4D]"
                              aria-hidden="true"
                            />
                            <span>
                              <strong className="text-[#172B4D]">
                                {t.archiveRefLabel}:{" "}
                              </strong>
                              <span className="font-mono text-[11px]">
                                {lead.archiveRef}
                              </span>
                            </span>
                          </div>
                        )}

                        <div className="flex items-start gap-2 text-slate-600">
                          <Archive
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#172B4D]"
                            aria-hidden="true"
                          />
                          <span>
                            <strong className="text-[#172B4D]">
                              {t.archiveSourceLabel}:{" "}
                            </strong>
                            {lead.sourceName}
                          </span>
                        </div>

                        {!isGenealogy && lead.citizenshipHint && (
                          <div className="rounded-lg border border-[#B8873B]/35 bg-[#FDF8EE] px-3 py-2 text-[11px] text-[#7A541C]">
                            <strong className="font-semibold">
                              {t.heritageHintLabel}:{" "}
                            </strong>
                            {lead.citizenshipHint}
                          </div>
                        )}

                        {(() => {
                          const safeHref = sanitizeExternalUrl(lead.sourceUrl);
                          if (!safeHref) return null;
                          return (
                            <a
                              href={safeHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() =>
                                trackEvent("free_source_clicked", {
                                  locale,
                                  scanId,
                                  tier,
                                  intent,
                                  country: lead.country,
                                  sourceName: lead.sourceName,
                                })
                              }
                              className="mt-2 inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-[#172B4D]/20 bg-[#F8F7F4] px-3 py-2 text-xs font-semibold text-[#172B4D] transition hover:border-[#172B4D] hover:bg-[#172B4D] hover:text-white"
                            >
                              <span>{t.openSourceBtn}</span>
                              <ExternalLink
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            </a>
                          );
                        })()}
                      </div>
                    </article>
                  );
                })}
              </div>

              {(canExpandFirstClick ||
                hasMoreBeyondFreeLimit ||
                (isPaidTier &&
                  hasExpandedOnce &&
                  allOpenLeads.length > INITIAL_VISIBLE_LEADS)) && (
                <div className="flex justify-center pt-1 print:hidden">
                  <button
                    type="button"
                    disabled={isLoadingMoreLeads}
                    onClick={handleOpenLeadsShowMore}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-xs font-bold text-[#172B4D] shadow-xs transition hover:border-[#172B4D] hover:bg-[#F8F7F4] disabled:opacity-60 sm:w-auto sm:text-sm"
                  >
                    {isLoadingMoreLeads ? (
                      <>
                        <Loader2
                          className="h-4 w-4 animate-spin"
                          aria-hidden="true"
                        />
                        <span>{fv.loadingMoreLeadsBtn}</span>
                      </>
                    ) : isPaidTier && hasExpandedOnce ? (
                      <>
                        <span>
                          {locale === "ru"
                            ? "Свернуть"
                            : locale === "uk"
                              ? "Згорнути"
                              : "Show less"}
                        </span>
                        <ChevronUp className="h-4 w-4" aria-hidden="true" />
                      </>
                    ) : hasMoreBeyondFreeLimit ? (
                      <>
                        <span>
                          {fv.showMoreRemainingBtn(formattedRemainingMatches)}
                        </span>
                        <ChevronDown className="h-4 w-4" aria-hidden="true" />
                      </>
                    ) : (
                      <>
                        <span>
                          {fv.showMoreLeadsBtn(firstClickPreviewAddCount)}
                        </span>
                        <ChevronDown className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              )}

              {!isPaidTier &&
                !canExpandFirstClick &&
                !hasMoreBeyondFreeLimit && (
                  <div className="flex justify-center pt-1 print:hidden">
                    <button
                      type="button"
                      onClick={() => handleLockedPortalUpgrade("rare_surname_closed_link")}
                      className="text-xs font-semibold text-[#8A6120] underline-offset-2 transition hover:text-[#172B4D] hover:underline"
                    >
                      {fv.rareLeadsClosedLink}
                    </button>
                  </div>
                )}
            </div>
          )}

          {allOpenLeads.length === 0 && !isPaidTier && (
            <div className="space-y-3 rounded-2xl border border-[#B8873B]/40 bg-[#FDF8EE] p-5 print:hidden">
              <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <p className="text-sm font-bold text-[#172B4D]">
                    {fv.noOpenLeadsPromptTitle}
                  </p>
                  <p className="text-xs leading-relaxed text-[#5C4115]">
                    {fv.closedArchivesPromptSub}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleLockedPortalUpgrade("no_open_leads_5eur_cta")
                  }
                  className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg bg-[#172B4D] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1E3A68]"
                >
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{fv.closedArchivesPromptCta}</span>
                </button>
              </div>
              {manualFallbackLinks.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 border-t border-[#B8873B]/25 pt-3">
                  <span className="text-[11px] font-medium text-[#6B4D1E]">
                    {fv.limitDialogManualSub}
                  </span>
                  {manualFallbackLinks.map((link) => {
                    const safeHref = sanitizeExternalUrl(link.url);
                    if (!safeHref) return null;
                    return (
                      <a
                        key={link.id}
                        href={safeHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() =>
                          trackEvent("deep_link_clicked", {
                            locale,
                            scanId,
                            portal: link.portal,
                            tier,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-full border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#172B4D] transition hover:border-[#172B4D]"
                      >
                        <span>{link.portal}</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 4. INTERACTIVE LIGHT MAP (Value Before Ask: show map + borders + pathways BEFORE gated-countries prompt) */}
          {fullReport.geocodedPlaces &&
            fullReport.geocodedPlaces.length > 0 && (
              <RootsMapSection
                locale={locale}
                places={fullReport.geocodedPlaces}
                intent={intent}
              />
            )}

          {/* 5. DETAILED HISTORICAL BORDER MATCHES (directly below the map) */}
          {!isGenealogy && fullReport.borderFindings.length > 0 && (
            <div className="space-y-3">
              <h3 className="flex items-center gap-2 text-base font-bold text-[#172B4D] sm:text-lg">
                <Globe2 className="h-4 w-4 text-[#2A6F4E]" aria-hidden="true" />
                <span>{t.bordersSectionTitle}</span>
              </h3>

              <div className="grid gap-3 md:grid-cols-2">
                {fullReport.borderFindings.map((bf) => {
                  const meta = COUNTRY_META[bf.country];
                  return (
                    <div
                      key={bf.id}
                      className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.accent}`}
                        >
                          {meta.flag} {bf.borderName}
                        </span>
                        <span className="font-mono text-xs text-slate-500">
                          {bf.era}
                        </span>
                      </div>
                      <p className="mt-2 text-xs font-semibold text-[#172B4D]">
                        {bf.ancestorName} — {bf.birthPlace}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        {bf.legalNote}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 6. MATCHED CITIZENSHIP & RESIDENCY PATHWAYS (Aha Moment: concrete programs & benefits) */}
          {!isGenealogy &&
            fullReport.freePathwayPreviews &&
            fullReport.freePathwayPreviews.length > 0 && (
              <PathwaysBenefitsSection
                locale={locale}
                pathways={fullReport.freePathwayPreviews}
                onExploreDeep={
                  !isPaidTier && !isJobActive
                    ? () => {
                        trackEvent("pathway_upgrade_clicked", {
                          locale,
                          scanId,
                          intent,
                          source: "pathways_section",
                        });
                        if (onConfirmUnlock) {
                          openInlineUpgrade({
                            hasDocs: false,
                            preferred: "full_dossier",
                          });
                        } else {
                          onOpenUnlock("full_dossier");
                        }
                      }
                    : undefined
                }
              />
            )}

          {/* 7. COMPACT PASSPORT COVERAGE HOOK (~10% open sources -> check gated archives, placed AFTER full free value) */}
          {!isGenealogy && !isPaidTier && !isJobActive && (
            <PassportCoverageHookCard
              locale={locale}
              matchedCountries={teaser.matchedCountries}
              onCheckClosedArchives={(selectedCountry) => {
                trackEvent("pathway_upgrade_clicked", {
                  locale,
                  scanId,
                  intent,
                  country: selectedCountry,
                });
                if (onConfirmUnlock) {
                  openInlineUpgrade({
                    hasDocs: false,
                    context: "passports",
                    targetCountry: selectedCountry,
                  });
                } else {
                  onOpenUnlock("full_dossier");
                }
              }}
            />
          )}

          {isGenealogy && (
            <GenealogyTimelineSection
              locale={locale}
              townContexts={fullReport.townContexts ?? []}
              leads={fullReport.leads}
              borderFindings={fullReport.borderFindings}
              matchedCountries={teaser.matchedCountries}
            />
          )}

          {/* 7. SURNAME CODE: ONOMASTICS + ARCHIVAL SPELLING VARIANTS */}
          <SurnameCodeSection
            locale={locale}
            surnameSignals={fullReport.surnameSignals}
            surnameVariants={fullReport.surnameVariants ?? []}
          />

          {/* 8. PAID ARCHIVE GUIDES (only shown when unlocked on paid tier) */}
          {fullReport.archiveGuides.length > 0 && (
            <div className="space-y-3">
              <h3 className="flex items-center gap-2 text-base font-bold text-[#172B4D] sm:text-lg">
                <Building2
                  className="h-4 w-4 text-[#B8873B]"
                  aria-hidden="true"
                />
                <span>{t.archivesSectionTitle}</span>
              </h3>

              <div className="grid gap-3 md:grid-cols-2">
                {fullReport.archiveGuides.map((guide) => {
                  const meta = COUNTRY_META[guide.country];
                  return (
                    <div
                      key={guide.id}
                      className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.accent}`}
                          >
                            {meta.flag} {meta.names[locale]}
                          </span>
                          <span className="text-xs text-slate-500">
                            {guide.location}
                          </span>
                        </div>
                        <h4 className="mt-2 text-sm font-bold text-[#172B4D]">
                          {guide.archiveName}
                        </h4>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                          {guide.recordsHeld}
                        </p>
                        {guide.howToSearch && (
                          <p className="mt-2 rounded-lg bg-[#F8F7F4] p-2.5 text-xs text-slate-700">
                            {guide.howToSearch}
                          </p>
                        )}
                      </div>

                      {(() => {
                        const safeHref = sanitizeExternalUrl(guide.url);
                        if (!safeHref) return null;
                        return (
                          <a
                            href={safeHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#172B4D] underline-offset-2 hover:underline"
                          >
                            <span>{t.openSourceBtn}</span>
                            <ExternalLink
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </a>
                        );
                      })()}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 9. ALL UNLOCKED ARCHIVE PORTALS (shown in full on paid tiers; free tier uses unified Section 6 + Usage Limit dialog) */}
          {isPaidTier && fullReport.deepLinks.length > 0 && (
            <div className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <div>
                <h3 className="flex items-center gap-2 text-base font-bold text-[#172B4D]">
                  <Compass
                    className="h-4 w-4 text-[#2A6F4E]"
                    aria-hidden="true"
                  />
                  <span>{t.deepLinksSectionTitle}</span>
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {t.deepLinksSectionSub}
                </p>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {fullReport.deepLinks.map((link) => {
                  const safeHref = sanitizeExternalUrl(link.url);
                  if (!safeHref) return null;
                  return (
                    <a
                      key={link.id}
                      href={safeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackEvent("deep_link_clicked", {
                          locale,
                          scanId,
                          portal: link.portal,
                          tier,
                        })
                      }
                      className="group flex flex-col justify-between rounded-xl border border-stone-200 bg-[#F8F7F4] p-3.5 transition hover:border-[#172B4D] hover:bg-white"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#172B4D]">
                            {link.portal}
                          </span>
                          <ExternalLink
                            className="h-3.5 w-3.5 shrink-0 text-slate-400 transition group-hover:text-[#172B4D]"
                            aria-hidden="true"
                          />
                        </div>
                        <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">
                          {link.description[locale]}
                        </p>
                      </div>
                      <div className="mt-2.5 truncate rounded bg-white px-2 py-1 font-mono text-[11px] text-[#7A541C]">
                        {link.queryUsed}
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>
          )}

          {/* 10. CONVERSATIONAL APP-STYLE DECISION CARD (ONLY ON FREE TIER) */}
          {!isPaidTier && !isJobActive && (
            <div
              ref={bridgeRef}
              className="rounded-2xl border-2 border-[#172B4D]/20 bg-white p-5 shadow-xl shadow-stone-900/5 sm:p-7 print:hidden"
            >
              {/* Decision Step 1: Did you find the person you were looking for? */}
              {feedbackStep === "ask_found" && (
                <div className="mx-auto max-w-2xl space-y-5 text-center">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B8873B]/35 bg-[#FDF8EE] px-3 py-1 text-[11px] font-bold text-[#8A6120]">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    {fb.questionBadge}
                  </span>

                  <div>
                    <h3 className="text-xl font-extrabold text-[#172B4D] sm:text-2xl">
                      {fb.questionTitle}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                      {fb.questionSub}
                    </p>
                  </div>

                  <div className="grid gap-3 pt-1 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => {
                        trackEvent("results_found_match_answered", {
                          locale,
                          scanId,
                          intent,
                          found: true,
                          leadsCount: teaser.totalLeads,
                        });
                        navigateFeedbackStep("found_yes");
                      }}
                      className="flex min-h-16 flex-col items-center justify-center rounded-2xl border-2 border-[#2A6F4E]/35 bg-[#EEF7F2]/60 px-4 py-3.5 text-center transition hover:border-[#2A6F4E] hover:bg-[#EEF7F2]"
                    >
                      <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#1E4F38] sm:text-base">
                        <ThumbsUp className="h-4 w-4" aria-hidden="true" />
                        <span>{fb.yesBtnTitle}</span>
                      </span>
                      <span className="mt-0.5 text-[11px] text-slate-600">
                        {fb.yesBtnSub}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        trackEvent("results_found_match_answered", {
                          locale,
                          scanId,
                          intent,
                          found: false,
                          leadsCount: teaser.totalLeads,
                        });
                        navigateFeedbackStep("ask_docs");
                      }}
                      className="flex min-h-16 flex-col items-center justify-center rounded-2xl border-2 border-[#172B4D] bg-[#172B4D] px-4 py-3.5 text-center text-white shadow-md shadow-[#172B4D]/15 transition hover:bg-[#1E3A68]"
                    >
                      <span className="inline-flex items-center gap-1.5 text-sm font-extrabold sm:text-base">
                        <span>{fb.noBtnTitle}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="mt-0.5 text-[11px] text-slate-200">
                        {fb.noBtnSub}
                      </span>
                    </button>
                  </div>
                </div>
              )}

              {/* Branch YES: Celebration + High-Intent Upgrade Bridge + Save/Expand */}
              {feedbackStep === "found_yes" && (
                <div className="mx-auto max-w-xl space-y-4 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#2A6F4E]/30 bg-[#EEF7F2] text-[#2A6F4E]">
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="text-xl font-extrabold text-[#172B4D]">
                    {fb.yesStateTitle}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {fb.yesStateSub}
                  </p>

                  {/* Peak-End Next Step: Turn Online Match into Official Archive Extracts */}
                  <div className="rounded-2xl border border-[#B8873B]/45 bg-[#FDF8EE] p-4 text-left space-y-3">
                    <p className="text-xs leading-relaxed text-[#5C4115]">
                      {fb.yesExploreDeepSub}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        if (onConfirmUnlock) {
                          openInlineUpgrade({ hasDocs: false });
                        } else {
                          onOpenUnlock(isGenealogy ? "deep_archive" : "full_dossier");
                        }
                      }}
                      className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-5 py-3 text-xs font-bold text-white shadow-md shadow-[#172B4D]/15 transition hover:bg-[#1E3A68] sm:text-sm"
                    >
                      <span>{fb.yesExploreDeepBtn}</span>
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:justify-center">
                    {scanId && (
                      <button
                        type="button"
                        onClick={handleCopyReportLink}
                        className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-[#172B4D]/25 bg-[#F8F7F4] px-4 py-2.5 text-xs font-bold text-[#172B4D] transition hover:border-[#172B4D] hover:bg-white"
                      >
                        {linkCopied ? (
                          <>
                            <Check className="h-4 w-4 text-[#2A6F4E]" aria-hidden="true" />
                            <span>{fb.yesCopiedLinkBtn}</span>
                          </>
                        ) : (
                          <>
                            <Link2 className="h-4 w-4" aria-hidden="true" />
                            <span>{fb.yesCopyLinkBtn}</span>
                          </>
                        )}
                      </button>
                    )}
                    {scanId && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowEmailSave(true);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-[#2A6F4E]/35 bg-[#EEF7F2] px-4 py-2.5 text-xs font-bold text-[#1E4F38] transition hover:bg-white"
                      >
                        <Mail className="h-4 w-4" aria-hidden="true" />
                        <span>{fv.emailSaveToggleBtn}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={onEditTree}
                      className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-xs font-bold text-[#172B4D] transition hover:border-[#172B4D]"
                    >
                      <span>{fb.yesCheckAnotherBtn}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Branch NO -> Step 2: Do you have old documents or family guesses? */}
              {feedbackStep === "ask_docs" && (
                <div className="mx-auto max-w-2xl space-y-5">
                  <button
                    type="button"
                    onClick={() => {
                      if (
                        typeof window !== "undefined" &&
                        resultsHistoryDepthRef.current > 0
                      ) {
                        window.history.back();
                      } else {
                        navigateFeedbackStep("ask_found");
                      }
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-[#172B4D]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{fb.backToQuestionBtn}</span>
                  </button>

                  <div className="text-center">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2A6F4E]/30 bg-[#EEF7F2] px-3 py-1 text-[11px] font-bold text-[#1E4F38]">
                      <FileSearch2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {fb.docsStepBadge}
                    </span>
                    <h3 className="mt-3 text-xl font-extrabold text-[#172B4D] sm:text-2xl">
                      {fb.docsStepTitle}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                      {fb.docsStepSub}
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => {
                        trackEvent("results_has_docs_answered", {
                          locale,
                          scanId,
                          intent,
                          hasDocsOrGuesses: true,
                        });
                        if (onConfirmUnlock) {
                          openInlineUpgrade({ hasDocs: true });
                        } else {
                          onOpenUnlock("deep_archive");
                        }
                      }}
                      className="flex min-h-20 flex-col items-center justify-center rounded-2xl border-2 border-[#2A6F4E] bg-[#EEF7F2]/70 px-4 py-4 text-center transition hover:bg-[#EEF7F2] hover:shadow-md"
                    >
                      <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#172B4D] sm:text-base">
                        <span>{fb.docsYesTitle}</span>
                        <ArrowRight className="h-4 w-4 text-[#2A6F4E]" aria-hidden="true" />
                      </span>
                      <span className="mt-1 text-xs text-slate-600">
                        {fb.docsYesSub}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        trackEvent("results_has_docs_answered", {
                          locale,
                          scanId,
                          intent,
                          hasDocsOrGuesses: false,
                        });
                        if (onConfirmUnlock) {
                          openInlineUpgrade({ hasDocs: false });
                        } else {
                          onOpenUnlock("deep_archive");
                        }
                      }}
                      className="flex min-h-20 flex-col items-center justify-center rounded-2xl border-2 border-stone-200 bg-[#F8F7F4] px-4 py-4 text-center transition hover:border-[#172B4D] hover:bg-white hover:shadow-md"
                    >
                      <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#172B4D] sm:text-base">
                        <span>{fb.docsNoTitle}</span>
                        <ArrowRight className="h-4 w-4 text-slate-500" aria-hidden="true" />
                      </span>
                      <span className="mt-1 text-xs text-slate-600">
                        {fb.docsNoSub}
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 11. QUICK-MODE ESCAPE HATCH: ADD MORE ANCESTORS FREE (placed after decision bridge) */}
          {isQuickMode && teaser.enteredPeopleCount <= 1 && !isPaidTier && (
            <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#2A6F4E]/25 bg-[#EEF7F2]/60 p-5 sm:flex-row sm:items-center print:hidden">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-[#172B4D] sm:text-base">
                  {fv.expandQuickTreeTitle}
                </h3>
                <p className="text-xs leading-relaxed text-slate-600">
                  {fv.expandQuickTreeSub}
                </p>
              </div>
              <button
                type="button"
                onClick={onEditTree}
                className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#172B4D] bg-white px-4 py-2.5 text-xs font-bold text-[#172B4D] transition hover:bg-[#172B4D] hover:text-white sm:w-auto"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{fv.expandQuickTreeBtn}</span>
              </button>
            </div>
          )}
        </>
      )}

      {/* Footer Actions */}
      <div className="flex flex-col items-stretch justify-center gap-2.5 pt-2 sm:flex-row sm:items-center sm:gap-3 print:hidden">
        {isGenealogy && canDownloadTree && tree && (
          <button
            type="button"
            onClick={() => {
              downloadTreeAsGedcom(tree);
              trackEvent("gedcom_exported", {
                locale,
                scanId,
                intent,
                source: "results_footer",
              });
            }}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#2A6F4E]/40 bg-[#EEF7F2] px-5 py-2.5 text-xs font-bold text-[#1E4F38] shadow-2xs transition hover:bg-[#2A6F4E] hover:text-white sm:text-sm"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>
              {locale === "ru"
                ? "Скачать дерево (.ged)"
                : locale === "uk"
                  ? "Завантажити дерево (.ged)"
                  : "Download Tree (.ged)"}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={onEditTree}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-xs font-bold text-[#172B4D] shadow-2xs transition hover:border-[#172B4D] sm:text-sm"
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
          <span>
            {isGenealogy
              ? t.editTreeBtn
              : locale === "ru"
                ? "Изменить список предков"
                : locale === "uk"
                  ? "Змінити список предків"
                  : "Edit ancestors"}
          </span>
        </button>

        <button
          type="button"
          onClick={onResetTree}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-stone-200 bg-[#F8F7F4] px-5 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-stone-300 hover:text-[#172B4D] sm:text-sm"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>
            {isGenealogy
              ? t.newTreeBtn
              : locale === "ru"
                ? "Новая проверка"
                : locale === "uk"
                  ? "Нова перевірка"
                  : "New check"}
          </span>
        </button>
      </div>

      {/* Native <dialog> Usage Limit Paywall (opened on 2nd "Show more" click on free tier) */}
      <dialog
        ref={limitDialogRef}
        aria-labelledby={limitDialogTitleId}
        {...({ closedby: "any" } as Record<string, string>)}
        className="m-auto max-h-[90dvh] w-[min(94vw,38rem)] flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white p-0 text-left shadow-2xl"
      >
        {/* Fixed header so close button always stays visible while scrolling */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-stone-200 bg-white px-5 py-3.5 sm:px-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B8873B]/40 bg-[#FDF8EE] px-3 py-1 text-[11px] font-bold text-[#8A6120]">
            <Lock className="h-3 w-3" aria-hidden="true" />
            {fv.limitDialogBadge}
          </span>
          <form method="dialog">
            <button
              type="submit"
              aria-label={fv.limitDialogCloseLabel}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 bg-white text-slate-600 transition hover:border-stone-400 hover:bg-[#F8F7F4] hover:text-[#172B4D]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>

        {/* Scrollable body */}
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-5 sm:p-6">
          <div className="space-y-2">
            <h1
              id={limitDialogTitleId}
              className="text-lg font-extrabold leading-snug text-[#172B4D] sm:text-xl"
            >
              {fv.limitDialogTitle(shownOpenLeadsCount, formattedTotalMatches)}
            </h1>
            <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
              {fv.limitDialogSub}
            </p>
          </div>

          {/* Primary Path: €5 Deep Archive + Automatic Filtering + 7 Databases */}
          <div className="space-y-3 rounded-xl border border-[#B8873B]/45 bg-[#FDF8EE]/75 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wide text-[#8A6120]">
              {fv.limitDialogDatabasesLabel}
            </p>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {lockedPortalItems.map((item) => {
                const queryBadge =
                  item.queryMode === "dm"
                    ? lockedDmPreview
                    : item.queryMode === "cyrillic"
                      ? lockedCyrillicPreview
                      : lockedLatinPreview;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[#B8873B]/25 bg-white px-2.5 py-1.5 text-xs"
                  >
                    <span className="truncate font-semibold text-[#172B4D]">
                      {item.portal}
                    </span>
                    <span className="shrink-0 rounded bg-[#F8F7F4] px-1.5 py-0.5 font-mono text-[10px] text-[#7A541C]">
                      {queryBadge}
                    </span>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              autoFocus
              onClick={() => {
                limitDialogRef.current?.close();
                trackEvent("archive_limit_dialog_cta_clicked", {
                  locale,
                  scanId,
                  intent,
                  totalMatches: totalOpenMatches,
                });
                if (onConfirmUnlock) {
                  openInlineUpgrade({
                    hasDocs: false,
                    preferred: "deep_archive",
                  });
                } else {
                  onOpenUnlock("deep_archive");
                }
              }}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-5 py-3 text-sm font-bold text-white shadow-md shadow-[#172B4D]/15 transition hover:bg-[#1E3A68]"
            >
              <span>{fv.limitDialogCta}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <p className="text-center text-[11px] font-medium text-[#6B4D1E]">
              {fv.limitDialogCtaHint}
            </p>
          </div>

          {/* Honest Escape Hatch: Continue Manually on Open Archive Websites */}
          {manualFallbackLinks.length > 0 && (
            <div className="space-y-2 border-t border-stone-200 pt-3.5">
              <div>
                <p className="text-xs font-bold text-[#172B4D]">
                  {fv.limitDialogManualTitle}
                </p>
                <p className="text-[11px] text-slate-500">
                  {fv.limitDialogManualSub}
                </p>
              </div>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {manualFallbackLinks.map((link) => {
                  const safeHref = sanitizeExternalUrl(link.url);
                  if (!safeHref) return null;
                  return (
                    <a
                      key={link.id}
                      href={safeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackEvent("archive_limit_manual_clicked", {
                          locale,
                          scanId,
                          intent,
                          portal: link.portal,
                        })
                      }
                      className="group flex items-center justify-between gap-2 rounded-xl border border-stone-200 bg-[#F8F7F4] px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#172B4D] hover:bg-white hover:text-[#172B4D]"
                    >
                      <span className="truncate">{link.portal}</span>
                      <ExternalLink
                        className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-[#172B4D]"
                        aria-hidden="true"
                      />
                    </a>
                  );
                })}
              </div>
            </div>
          )}

          {/* Bottom close button so user can easily dismiss after scrolling */}
          <form method="dialog" className="pt-1">
            <button
              type="submit"
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-[#172B4D] hover:bg-[#F8F7F4] hover:text-[#172B4D] sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{fv.limitDialogBackBtn}</span>
            </button>
          </form>
        </div>
      </dialog>
    </section>
  );
}
