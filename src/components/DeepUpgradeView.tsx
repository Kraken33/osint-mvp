"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Crown,
  FileSearch2,
  FileText,
  Loader2,
  LockOpen,
  Mail,
  MessageSquareText,
  Paperclip,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { LocalhostPrefillButton } from "@/components/LocalhostPrefillButton";
import { trackEvent } from "@/lib/analytics/track";
import { ONBOARDING_TRANSLATIONS } from "@/lib/i18n/onboardingTranslations";
import { COUNTRY_META } from "@/lib/i18n/translations";
import { TREE_TRANSLATIONS } from "@/lib/i18n/treeTranslations";
import type {
  LavaCurrency,
  LavaPaymentMethod,
} from "@/lib/payments/lavaClient";
import {
  getUpgradeDeltaEur,
  TIER_MAX_FILES,
  TIER_PRICE_EUR,
  TIER_RANK,
  type PaidReportTier,
  type ReportTier,
  type TreeScanTeaser,
  type UserAttachmentPayload,
  type UserIntent,
  type UserResearchContextInput,
} from "@/lib/tree/treeTypes";
import type { CountryCode, Locale } from "@/lib/types";

interface DeepUpgradeViewProps {
  locale: Locale;
  scanId?: string;
  intent: UserIntent;
  hasDocsOrGuesses: boolean;
  entryContext?: "default" | "passports";
  targetCountry?: CountryCode;
  currentTier: ReportTier;
  initialSelectedTier?: PaidReportTier;
  teaser: TreeScanTeaser;
  gapAnalysis?: string;
  recommendedDeepActions?: string[];
  isUnlocking: boolean;
  checkoutError?: string | null;
  onBackToReport: () => void;
  onConfirmUnlock: (
    targetTier: PaidReportTier,
    email: string,
    currency: LavaCurrency,
    paymentMethod: LavaPaymentMethod | undefined,
    userContext?: UserResearchContextInput
  ) => void;
}

type PreviewTabId = "letter" | "town" | "ocr" | "roadmap";

const PAID_DEEP_TIERS: PaidReportTier[] = ["deep_archive", "full_dossier"];

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);
const MAX_FILE_BYTES = 4 * 1024 * 1024;

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const idx = result.indexOf(",");
      resolve(idx >= 0 ? result.slice(idx + 1) : result);
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

function formatBytes(bytes?: number): string {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function DeepUpgradeView({
  locale,
  scanId,
  intent,
  hasDocsOrGuesses,
  entryContext = "default",
  targetCountry,
  currentTier,
  initialSelectedTier,
  teaser,
  gapAnalysis,
  recommendedDeepActions = [],
  isUnlocking,
  checkoutError,
  onBackToReport,
  onConfirmUnlock,
}: DeepUpgradeViewProps) {
  const emailId = useId();
  const emailHintId = useId();
  const emailErrorId = useId();
  const notesId = useId();
  const fileInputId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const checkoutFormRef = useRef<HTMLFormElement | null>(null);

  const ot = ONBOARDING_TRANSLATIONS[locale];
  const u = ot.upgradeScreen;
  const p = TREE_TRANSLATIONS[locale].pricing;
  const isGenealogy = intent === "genealogy";
  const isUpgradeMode = currentTier === "deep_archive";

  const defaultTier: PaidReportTier = (() => {
    if (
      initialSelectedTier &&
      initialSelectedTier !== "basic" &&
      TIER_RANK[initialSelectedTier] > TIER_RANK[currentTier]
    ) {
      return initialSelectedTier;
    }
    if (currentTier === "deep_archive") return "full_dossier";
    return isGenealogy ? "deep_archive" : "full_dossier";
  })();

  const [selectedTier, setSelectedTier] = useState<PaidReportTier>(defaultTier);
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [currency, setCurrency] = useState<LavaCurrency>("EUR");
  const [paymentMethod, setPaymentMethod] = useState<LavaPaymentMethod>("CARD");
  // Auto-open document uploader when user explicitly answered "Yes, I have documents or guesses"
  const [showExtraContext, setShowExtraContext] =
    useState<boolean>(hasDocsOrGuesses);
  const [notes, setNotes] = useState("");
  const [attachments, setAttachments] = useState<UserAttachmentPayload[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);

  const effectiveTier: PaidReportTier =
    selectedTier !== "basic" && TIER_RANK[selectedTier] > TIER_RANK[currentTier]
      ? selectedTier
      : defaultTier;

  const maxFiles = TIER_MAX_FILES[effectiveTier];
  const deltaEur = getUpgradeDeltaEur(currentTier, effectiveTier);
  const visibleAttachments = attachments.slice(0, maxFiles);

  const sampleSurname =
    teaser.surnamesAnalyzed[0] ||
    (locale === "en" ? "Kowalska" : "Ковальская");
  const sampleTown =
    teaser.borderFindingsPreview[0]?.birthPlace.split(",")[0] ||
    (locale === "ru" ? "Львов" : locale === "uk" ? "Львів" : "Lviv");
  const sampleCountry = targetCountry ?? teaser.matchedCountries[0] ?? "PL";
  const sampleCountryMeta = COUNTRY_META[sampleCountry];

  const isPassportsSpotlight = entryContext === "passports";
  const targetCountryReadable = targetCountry
    ? `${COUNTRY_META[targetCountry].flag} ${COUNTRY_META[targetCountry].names[locale]}`
    : undefined;
  const openCountriesReadable =
    teaser.matchedCountries.length > 0
      ? teaser.matchedCountries
          .map(
            (code) => `${COUNTRY_META[code].flag} ${COUNTRY_META[code].names[locale]}`
          )
          .join(", ")
      : undefined;

  const handleSelectTier = (tierId: PaidReportTier) => {
    setSelectedTier(tierId);
    setFileError(null);
    trackEvent("tier_switched", { locale, tier: tierId, source: "inline_screen" });
    const limit = TIER_MAX_FILES[tierId];
    if (attachments.length > limit) {
      setAttachments((prev) => prev.slice(0, limit));
    }
  };

  const handlePreviewOpened = (tab: PreviewTabId) => {
    trackEvent("packages_preview_tab_clicked", {
      locale,
      scanId,
      tab,
      intent,
    });
  };

  const handleFilesSelected = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFileError(null);
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const remaining = maxFiles - visibleAttachments.length;
    if (remaining <= 0) {
      setFileError(p.filesLimitError(maxFiles));
      e.target.value = "";
      return;
    }

    const toProcess = files.slice(0, remaining);
    if (files.length > remaining) {
      setFileError(p.filesLimitError(maxFiles));
    }

    const nextItems: UserAttachmentPayload[] = [];
    for (const file of toProcess) {
      if (!ALLOWED_TYPES.has(file.type) || file.size > MAX_FILE_BYTES) {
        setFileError(p.filesSizeError);
        continue;
      }
      try {
        const dataBase64 = await readFileAsBase64(file);
        nextItems.push({
          name: file.name,
          mimeType: file.type,
          dataBase64,
          sizeBytes: file.size,
        });
      } catch {
        setFileError(p.filesSizeError);
      }
    }

    if (nextItems.length > 0) {
      setAttachments((prev) => {
        const merged = [...prev, ...nextItems].slice(0, maxFiles);
        trackEvent("attachment_added", {
          locale,
          tier: effectiveTier,
          count: merged.length,
          mimeType: nextItems[0].mimeType,
        });
        return merged;
      });
    }
    e.target.value = "";
  };

  const handleRemoveAttachment = (idx: number) => {
    setFileError(null);
    setAttachments((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmitCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      trackEvent("checkout_validation_failed", {
        locale,
        scanId,
        tier: effectiveTier,
        field: "email",
      });
      setEmailError(
        locale === "ru"
          ? "Введите корректный email для чека и постоянной ссылки на отчёт."
          : locale === "uk"
            ? "Введіть коректний email для чека та постійного посилання на звіт."
            : "Please enter a valid email address for your receipt and report link."
      );
      emailInputRef.current?.focus();
      return;
    }
    setEmailError(null);

    const cleanNotes = notes.trim();
    const targetCountryNote =
      targetCountry &&
      !cleanNotes
        .toLowerCase()
        .includes(COUNTRY_META[targetCountry].names[locale].toLowerCase())
        ? locale === "ru"
          ? `Целевая страна для проверки по закрытым базам: ${COUNTRY_META[targetCountry].names.ru} (${targetCountry}).`
          : locale === "uk"
            ? `Цільова країна для перевірки у закритих базах: ${COUNTRY_META[targetCountry].names.uk} (${targetCountry}).`
            : `Target citizenship country to verify in gated archives: ${COUNTRY_META[targetCountry].names.en} (${targetCountry}).`
        : "";
    const combinedNotes = [targetCountryNote, cleanNotes]
      .filter(Boolean)
      .join("\n");

    const userContext: UserResearchContextInput | undefined =
      combinedNotes || visibleAttachments.length > 0
        ? {
            notes: combinedNotes || undefined,
            attachments:
              visibleAttachments.length > 0 ? visibleAttachments : undefined,
          }
        : undefined;

    const resolvedPaymentMethod: LavaPaymentMethod | undefined =
      currency === "EUR"
        ? paymentMethod === "APPLE_PAY" || paymentMethod === "PAYPAL"
          ? paymentMethod
          : "CARD"
        : currency === "RUB"
          ? paymentMethod === "SBP"
            ? "SBP"
            : undefined
          : "CARD";

    onConfirmUnlock(
      effectiveTier,
      trimmedEmail,
      currency,
      resolvedPaymentMethod,
      userContext
    );
  };

  const spotlightBadge = isPassportsSpotlight
    ? u.passportsSpotlightBadge(targetCountryReadable)
    : hasDocsOrGuesses
      ? u.docsSpotlightBadge
      : u.archivesSpotlightBadge;

  const spotlightTitle = isPassportsSpotlight
    ? u.passportsSpotlightTitle(targetCountryReadable)
    : hasDocsOrGuesses
      ? u.docsSpotlightTitle
      : isGenealogy
        ? u.genealogySpotlightTitle
        : u.archivesSpotlightTitle;

  const spotlightSub = isPassportsSpotlight
    ? u.passportsSpotlightSub(targetCountryReadable, openCountriesReadable)
    : hasDocsOrGuesses
      ? u.docsSpotlightSub
      : isGenealogy
        ? u.genealogySpotlightSub
        : u.archivesSpotlightSub;

  const spotlightBullets = isPassportsSpotlight
    ? u.passportsSpotlightBullets(targetCountryReadable)
    : hasDocsOrGuesses
      ? u.docsSpotlightBullets
      : u.archivesSpotlightBullets;

  const previewItemsMap: Record<
    PreviewTabId,
    {
      id: PreviewTabId;
      label: string;
      summary: string;
      tierTag: string;
      isDossierOnly?: boolean;
    }
  > = {
    letter: {
      id: "letter",
      label: u.previewTabs.letter,
      summary: u.previewSummaries.letter,
      tierTag: u.previewBothTiersTag,
    },
    town: {
      id: "town",
      label: u.previewTabs.town,
      summary: u.previewSummaries.town,
      tierTag: u.previewBothTiersTag,
    },
    ocr: {
      id: "ocr",
      label: u.previewTabs.ocr,
      summary: u.previewSummaries.ocr,
      tierTag: u.previewBothTiersTag,
    },
    roadmap: {
      id: "roadmap",
      label: u.previewTabs.roadmap,
      summary: u.previewSummaries.roadmap,
      tierTag: u.previewDossierOnlyTag,
      isDossierOnly: true,
    },
  };

  const previewOrder: PreviewTabId[] = hasDocsOrGuesses
    ? ["ocr", "town", "letter", "roadmap"]
    : isPassportsSpotlight
      ? ["town", "ocr", "letter", "roadmap"]
      : ["town", "letter", "ocr", "roadmap"];

  const previewItems = previewOrder.map((id) => previewItemsMap[id]);

  const renderPreviewPanel = (id: PreviewTabId) => {
    if (id === "letter") {
      return (
        <div className="rounded-xl border border-stone-200 bg-[#F8F7F4] p-3.5 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#172B4D]">
              {sampleCountryMeta.flag}{" "}
              {sampleCountry === "PL"
                ? "Archiwum Państwowe / AGAD (PL)"
                : sampleCountry === "DE"
                  ? "Bundesarchiv / Standesamt (DE)"
                  : sampleCountry === "RO"
                    ? "Arhivele Naționale ale României (RO)"
                    : "Областной государственный архив / ЗАГС"}
            </span>
            <span className="rounded-md bg-[#EEF7F2] px-2 py-0.5 text-[10px] font-bold text-[#1E4F38]">
              {locale === "ru"
                ? "Пример персонализации"
                : locale === "uk"
                  ? "Приклад персоналізації"
                  : "Personalized preview"}
            </span>
          </div>
          <pre className="mt-3 overflow-x-auto whitespace-pre-wrap rounded-lg border border-stone-200 bg-white p-3.5 font-mono text-[11px] leading-relaxed text-slate-700">
            {sampleCountry === "PL"
              ? `Do: Archiwum Państwowe / AGAD\nDotyczy: Kwerenda archiwalna — ${sampleSurname} (${sampleTown})\n\nSzanowni Państwo,\nzwracam się z uprzejmą prośbą o przeprowadzenie kwerendy w księgach metrykalnych oraz rejestrach mieszkańców (1920–1939) dotyczących mojego przodka:\n• Nazwisko: ${sampleSurname}\n• Miejscowość: ${sampleTown}\n... [полный текст письма с контактами и вариантами фамилии]`
              : sampleCountry === "DE"
                ? `An das Bundesarchiv / Standesamt\nBetreff: Archivische Recherche — ${sampleSurname} (${sampleTown})\n\nSehr geehrte Damen und Herren,\nzur Klärung meiner Familiengeschichte bitte ich höflich um Recherche zu meinem Vorfahren:\n• Name: ${sampleSurname}\n• Herkunftsort: ${sampleTown}\n... [полный текст письма на немецком языке]`
                : `В Государственный архив / Отдел ЗАГС (${sampleTown})\nЗАЯВЛЕНИЕ О ВЫДАЧЕ АРХИВНОЙ СПРАВКИ\n\nПрошу провести архивный поиск актовой записи в отношении моего прямого предка:\n• Фамилия: ${sampleSurname}\n• Населённый пункт: ${sampleTown}\n... [полный юридически грамотный запрос + варианты написания]`}
          </pre>
        </div>
      );
    }

    if (id === "town") {
      return (
        <div className="space-y-2.5 rounded-xl border border-stone-200 bg-[#F8F7F4] p-3.5 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-bold text-[#172B4D]">
              📍 {sampleTown} →{" "}
              {locale === "ru"
                ? "Точная карта архивов и метрических книг"
                : locale === "uk"
                  ? "Точна мапа архівів і метричних книг"
                  : "Exact archive & metric-book map"}
            </span>
            <span className="font-mono text-[11px] text-[#8A6120]">
              €5 • {u.compareDeepLabel}
            </span>
          </div>
          <div className="grid gap-2.5 text-xs sm:grid-cols-2">
            <div className="rounded-lg border border-stone-200 bg-white p-3">
              <div className="font-bold text-[#172B4D]">
                {locale === "ru"
                  ? "Исторические названия и фонды"
                  : locale === "uk"
                    ? "Історичні назви та фонди"
                    : "Historical names & fonds"}
              </div>
              <p className="mt-1 text-slate-600">
                {locale === "ru"
                  ? `Устанавливаем, куда именно перевезли метрические книги и акты ЗАГС по г. ${sampleTown} после 1945 года, какие годы сохранились и в каком фонде они лежат.`
                  : locale === "uk"
                    ? `Встановлюємо, куди перевезли метричні книги та акти РАЦС по м. ${sampleTown} після 1945 року, які роки збереглися та в якому фонді вони лежать.`
                    : `Traces where surviving vital and parish books for ${sampleTown} were transferred after WWII and which exact archive holds them today.`}
              </p>
            </div>
            <div className="rounded-lg border border-stone-200 bg-white p-3">
              <div className="font-bold text-[#172B4D]">
                {locale === "ru"
                  ? "7 закрытых и профильных баз"
                  : locale === "uk"
                    ? "7 закритих і профільних баз"
                    : "7 pre-filled gated portals"}
              </div>
              <p className="mt-1 text-slate-600">
                {locale === "ru"
                  ? `Готовые запросы с фамилией ${sampleSurname} в Arolsen Archives, Yad Vashem, JewishGen, CompGen 1890, Яндекс Архив, Память Народа и Familio.`
                  : locale === "uk"
                    ? `Готові запити з прізвищем ${sampleSurname} у Arolsen Archives, Yad Vashem, JewishGen, CompGen 1890, Яндекс Архів, Пам'ять Народу та Familio.`
                    : `Ready queries for ${sampleSurname} across Arolsen Archives, Yad Vashem, JewishGen, CompGen 1890, Yandex Archive, Pamyat Naroda, and Familio.`}
              </p>
            </div>
          </div>
        </div>
      );
    }

    if (id === "ocr") {
      return (
        <div className="space-y-2.5 rounded-xl border border-[#2A6F4E]/30 bg-[#EEF7F2]/50 p-3.5 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-bold text-[#172B4D]">
              📄{" "}
              {locale === "ru"
                ? "Пример разбора старой справки и семейных версий"
                : locale === "uk"
                  ? "Приклад розбору старої довідки та сімейних версій"
                  : "Sample Certificate & Hypothesis Review"}
            </span>
            <span className="rounded-full border border-[#2A6F4E]/40 bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#1E4F38]">
              {locale === "ru"
                ? "До 2 файлов (€5) / До 5 (€15)"
                : locale === "uk"
                  ? "До 2 файлів (€5) / До 5 (€15)"
                  : "Up to 2 files (€5) / 5 (€15)"}
            </span>
          </div>
          <div className="space-y-1.5 rounded-lg border border-stone-200 bg-white p-3.5 text-xs">
            <div className="flex flex-wrap gap-1.5">
              <span className="rounded bg-[#F8F7F4] px-2 py-0.5 font-mono text-[11px] text-[#172B4D]">
                📍 {sampleTown}
              </span>
              <span className="rounded bg-[#FDF8EE] px-2 py-0.5 font-semibold text-[#8A6120]">
                {locale === "ru"
                  ? "5-я графа: расшифровано"
                  : locale === "uk"
                    ? "5-та графа: розшифровано"
                    : "Ethnicity line extracted"}
              </span>
              <span className="rounded bg-[#EEF7F2] px-2 py-0.5 font-semibold text-[#1E4F38]">
                {locale === "ru"
                  ? "Статус: нужен дубликат + апостиль"
                  : locale === "uk"
                    ? "Статус: потрібен дублікат + апостиль"
                    : "Status: duplicate + apostille"}
              </span>
            </div>
            <p className="leading-relaxed text-slate-600">
              {locale === "ru"
                ? "Мы расшифровываем старые печати ЗАГС и почерк, находим расхождения в буквах фамилии и проверяем каждую вашу семейную версию (Правдоподобно / Нужна архивная проверка / Есть несостыковка)."
                : locale === "uk"
                  ? "Ми розшифровуємо старі печатки РАЦС і почерк, знаходимо розбіжності в літерах прізвища та перевіряємо кожну сімейну версію."
                  : "We transcribe old stamps and handwriting, flag surname spelling mismatches, and check each family hypothesis against historical borders."}
            </p>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-2 rounded-xl border border-stone-200 bg-[#F8F7F4] p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-bold text-[#172B4D]">
            🗺️{" "}
            {isGenealogy
              ? locale === "ru"
                ? "Углублённый поиск + пошаговый план восстановления рода (PDF)"
                : locale === "uk"
                  ? "Поглиблений пошук + покроковий план відновлення роду (PDF)"
                  : "Deeper Multi-Stage Search + Genealogy Plan (PDF)"
              : locale === "ru"
                ? "Углублённый поиск + правовой аудит 2026 и маршрут подачи (PDF)"
                : locale === "uk"
                  ? "Поглиблений пошук + правовий аудит 2026 і маршрут подачі (PDF)"
                  : "Deeper Multi-Stage Search + 2026 Legal Audit & Filing Roadmap (PDF)"}
          </span>
          <span className="rounded-full bg-[#172B4D] px-2.5 py-0.5 text-[10px] font-bold text-white">
            €15 • {u.compareDossierLabel}
          </span>
        </div>
        <ol className="space-y-1.5 text-xs text-slate-700">
          <li className="rounded-lg border border-stone-200 bg-white px-3 py-2">
            <strong className="text-[#172B4D]">1. </strong>
            {isGenealogy
              ? locale === "ru"
                ? "Многоступенчатый углублённый поиск с перекрёстной сверкой архивных фондов и цепочкой актов ЗАГС и метрик до XIX века."
                : locale === "uk"
                  ? "Багатоступеневий поглиблений пошук із перехресною звіркою архівних фондів і ланцюжком актів РАЦС і метрик до XIX ст."
                  : "Multi-stage deeper archival search with cross-checked fonds and a chronological vital-record chain back toward the 19th century."
              : locale === "ru"
                ? "Расширенный многоступенчатый поиск с перекрёстной сверкой источников и проверкой юридических ограничений 2026 года (год рождения, колено родства, язык)."
                : locale === "uk"
                  ? "Розширений багатоступеневий пошук із перехресною звіркою джерел та перевіркою юридичних обмежень 2026 року (рік народження, коліно, мова)."
                  : "Multi-stage cross-checked search with a 2026 legal eligibility audit (birth-year cutoffs, generational limits, language rules)."}
          </li>
          <li className="rounded-lg border border-stone-200 bg-white px-3 py-2">
            <strong className="text-[#172B4D]">2. </strong>
            {locale === "ru"
              ? "Чёткий пошаговый маршрут от первого запроса до подачи (что запросить сразу, где нужен апостиль, каких ошибок избежать) + готовый PDF для печати."
              : locale === "uk"
                ? "Чіткий покроковий маршрут від першого запиту до подачі (що замовити одразу, де потрібен апостиль, яких помилок уникнути) + PDF для друку."
                : "Clear step-by-step action roadmap from first request to filing (what to request first, apostille order, pitfalls to avoid) + printable PDF dossier."}
          </li>
        </ol>
      </div>
    );
  };

  return (
    <section className="mx-auto w-full min-w-0 max-w-4xl space-y-6">
      {/* Top back bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackToReport}
          className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-bold text-[#172B4D] shadow-2xs transition hover:border-[#172B4D]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{u.backToReportBtn}</span>
        </button>

        {teaser.matchedCountries.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {teaser.matchedCountries.slice(0, 4).map((c) => {
              const meta = COUNTRY_META[c];
              return (
                <span
                  key={c}
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.accent}`}
                >
                  {meta.flag} {meta.names[locale]}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* 1. PERSONALIZED SPOTLIGHT HERO */}
      <div
        className={`rounded-2xl border-2 p-5 shadow-lg shadow-stone-900/5 sm:p-7 ${
          hasDocsOrGuesses
            ? "border-[#2A6F4E]/45 bg-gradient-to-br from-[#EEF7F2] via-white to-[#FDF8EE]"
            : "border-[#B8873B]/45 bg-gradient-to-br from-[#FDF8EE] via-white to-[#F8F7F4]"
        }`}
      >
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold tracking-wider ${
            hasDocsOrGuesses
              ? "border-[#2A6F4E]/35 bg-white text-[#1E4F38]"
              : "border-[#B8873B]/40 bg-white text-[#8A6120]"
          }`}
        >
          {hasDocsOrGuesses ? (
            <FileSearch2 className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{spotlightBadge}</span>
        </span>

        <h1 className="mt-3 text-xl font-extrabold leading-snug text-[#172B4D] sm:text-2xl">
          {spotlightTitle}
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-slate-700 sm:text-sm">
          {spotlightSub}
        </p>

        <ul className="mt-4 space-y-2">
          {spotlightBullets.map((b) => (
            <li
              key={b}
              className="flex items-start gap-2 text-xs font-medium text-[#172B4D] sm:text-sm"
            >
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[#2A6F4E]"
                aria-hidden="true"
              />
              <span>{b}</span>
            </li>
          ))}
        </ul>

        {/* Personalized AI Gap Analysis */}
        {gapAnalysis && (
          <div className="mt-4 rounded-xl border border-stone-200 bg-white/90 p-4">
            <p className="text-xs leading-relaxed text-slate-700">
              {gapAnalysis}
            </p>
            {recommendedDeepActions.length > 0 && (
              <ul className="mt-2.5 space-y-1 border-t border-stone-100 pt-2.5">
                {recommendedDeepActions.slice(0, 3).map((act) => (
                  <li
                    key={act}
                    className="flex items-start gap-1.5 text-[11px] text-slate-600"
                  >
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B8873B]"
                      aria-hidden="true"
                    />
                    <span>{act}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Quick jump to packages & checkout for ready buyers */}
        <div className="mt-4 pt-1">
          <button
            type="button"
            onClick={() =>
              checkoutFormRef.current?.scrollIntoView({ behavior: "smooth" })
            }
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#1E3A68] sm:text-sm"
          >
            <span>{u.jumpToPlansBtn}</span>
          </button>
        </div>
      </div>

      {/* 2. ALL 4 BENEFITS STACKED VERTICALLY WITH "DETAILS" DISCLOSURE PREVIEWS */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-base font-bold text-[#172B4D] sm:text-lg">
          {u.previewSectionTitle}
        </h2>
        <p className="mt-1 text-xs text-slate-600">{u.previewSectionSub}</p>

        <div className="mt-4 space-y-2.5">
          {previewItems.map((item) => (
            <details
              key={item.id}
              onToggle={(e) => {
                if (e.currentTarget.open) {
                  handlePreviewOpened(item.id);
                }
              }}
              className="roots-disclosure group rounded-xl border border-stone-200 bg-[#F8F7F4]/60 transition open:border-[#172B4D]/30 open:bg-white open:shadow-xs"
            >
              <summary className="flex cursor-pointer list-none flex-col gap-2.5 p-3.5 select-none sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-4 [&::-webkit-details-marker]:hidden [&::marker]:hidden">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-extrabold text-[#172B4D] sm:text-sm">
                      {item.label}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        item.isDossierOnly
                          ? "bg-[#172B4D] text-white"
                          : "border border-[#2A6F4E]/30 bg-[#EEF7F2] text-[#1E4F38]"
                      }`}
                    >
                      {item.tierTag}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {item.summary}
                  </p>
                </div>

                <span className="inline-flex shrink-0 items-center justify-center gap-1 self-start rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-bold text-[#172B4D] transition group-hover:border-[#172B4D] sm:self-center">
                  <span className="group-open:hidden">{u.previewMoreBtn}</span>
                  <span className="hidden group-open:inline">
                    {u.previewLessBtn}
                  </span>
                  <ChevronDown
                    className="h-3.5 w-3.5 shrink-0 text-slate-500 transition-transform duration-200 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </span>
              </summary>

              <div className="border-t border-stone-200/80 px-3.5 pb-3.5 pt-3 sm:px-4 sm:pb-4">
                {renderPreviewPanel(item.id)}
              </div>
            </details>
          ))}
        </div>

        {/* Collapsible Free vs €5 vs €15 Feature Comparison Table */}
        <details className="group mt-4 rounded-xl border border-stone-200 bg-[#F8F7F4]/70">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-xs font-bold text-[#172B4D] select-none sm:text-sm [&::-webkit-details-marker]:hidden [&::marker]:hidden">
            <span>{u.compareTitle}</span>
            <ChevronDown
              className="h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <div className="overflow-x-auto border-t border-stone-200 bg-white px-3 py-3 sm:px-4">
            <table className="w-full min-w-[28rem] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-stone-200 text-[11px] font-bold text-slate-500">
                  <th className="py-2 pr-3 font-semibold text-[#172B4D]">
                    {locale === "ru"
                      ? "Что входит"
                      : locale === "uk"
                        ? "Що входить"
                        : "Included"}
                  </th>
                  <th className="px-2 py-2 text-center">{u.compareFreeHeader}</th>
                  <th className="px-2 py-2 text-center text-[#8A6120]">
                    €5 · {u.compareDeepLabel}
                  </th>
                  <th className="px-2 py-2 text-center text-[#172B4D]">
                    €15 · {u.compareDossierLabel}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {u.compareRows.map((row) => (
                  <tr key={row.label}>
                    <td className="py-2 pr-3 text-slate-700">{row.label}</td>
                    {[row.free, row.deep, row.dossier].map((val, idx) => (
                      <td key={idx} className="px-2 py-2 text-center font-semibold">
                        {val === true ? (
                          <span className="text-[#2A6F4E]">✓</span>
                        ) : val === false ? (
                          <span className="text-slate-300">—</span>
                        ) : (
                          <span className="text-[#172B4D]">{val}</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </div>

      {/* 3. INLINE TIER SELECTION + OPTIONAL DOCS/NOTES + LAVA.TOP CHECKOUT */}
      <form
        ref={checkoutFormRef}
        id="checkout-plans"
        onSubmit={handleSubmitCheckout}
        noValidate
        className="space-y-5 rounded-2xl border-2 border-[#172B4D]/25 bg-white p-5 shadow-xl shadow-stone-900/5 sm:p-7"
      >
        <div className="space-y-2">
          <h2 className="text-base font-extrabold text-[#172B4D] sm:text-lg">
            {u.choosePlanTitle}
          </h2>
          {/* Price Anchor Callout */}
          <div className="rounded-xl border border-stone-200 bg-[#F8F7F4] px-3.5 py-2.5 text-xs leading-relaxed text-slate-600">
            <strong className="font-bold text-[#172B4D]">
              {u.priceAnchorTitle}:{" "}
            </strong>
            <span>{u.priceAnchorText}</span>
          </div>
        </div>

        {/* Tier Cards (€15 anchored first for Citizenship, €5 first for Genealogy) */}
        <div className="grid gap-3.5 md:grid-cols-2">
          {(isGenealogy
            ? PAID_DEEP_TIERS
            : (["full_dossier", "deep_archive"] as PaidReportTier[])
          ).map((tierId) => {
            const baseCopy = p.tiers[tierId];
            const tierKey = tierId as "deep_archive" | "full_dossier";
            const tierName = isGenealogy
              ? u.genealogyTierNames[tierKey].name
              : baseCopy.name;
            const tierTagline = isGenealogy
              ? u.genealogyTierNames[tierKey].tagline
              : baseCopy.tagline;
            const outcomes =
              u.tierOutcomes[isGenealogy ? "genealogy" : "citizenship"][
                tierKey
              ];

            const alreadyOwned = TIER_RANK[currentTier] >= TIER_RANK[tierId];
            const isSelected = !alreadyOwned && effectiveTier === tierId;
            const fullPrice = TIER_PRICE_EUR[tierId];
            const diffPrice = getUpgradeDeltaEur(currentTier, tierId);
            const isMax = tierId === "full_dossier";

            return (
              <button
                key={tierId}
                type="button"
                disabled={alreadyOwned}
                onClick={() => handleSelectTier(tierId)}
                aria-pressed={isSelected}
                className={`relative flex flex-col justify-between rounded-2xl border-2 p-4 text-left transition sm:p-5 ${
                  alreadyOwned
                    ? "cursor-default border-stone-200 bg-stone-50 opacity-65"
                    : isSelected
                      ? isMax
                        ? "border-[#172B4D] bg-gradient-to-b from-[#FDF8EE]/85 via-white to-[#F8F7F4] ring-2 ring-[#172B4D]/15 shadow-lg"
                        : "border-[#172B4D] bg-[#F8F7F4] ring-2 ring-[#172B4D]/15 shadow-md"
                      : isMax
                        ? "border-[#B8873B]/50 bg-[#FDF8EE]/35 hover:border-[#172B4D]"
                        : "border-stone-200 bg-white hover:border-[#B8873B]"
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-[#172B4D] sm:text-base">
                      {tierName}
                    </span>
                    {alreadyOwned ? (
                      <span className="rounded-full bg-[#EEF7F2] px-2 py-0.5 text-[10px] font-bold text-[#2A6F4E]">
                        {p.includedLabel}
                      </span>
                    ) : baseCopy.badge ? (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          isMax
                            ? "bg-[#172B4D] text-[#E4B865]"
                            : "border border-[#B8873B]/40 bg-[#FDF8EE] text-[#8A6120]"
                        }`}
                      >
                        {isMax ? (
                          <Crown className="h-2.5 w-2.5" aria-hidden="true" />
                        ) : (
                          <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                        )}
                        {isMax && !isGenealogy
                          ? u.recommendedForCitizenshipBadge
                          : baseCopy.badge}
                      </span>
                    ) : null}
                  </div>

                  <p className="mt-1 text-xs text-slate-600">{tierTagline}</p>

                  <div className="mt-3 flex items-baseline gap-2">
                    {alreadyOwned ? (
                      <span className="text-lg font-extrabold text-slate-400 line-through">
                        €{fullPrice}
                      </span>
                    ) : isUpgradeMode ? (
                      <>
                        <span className="text-2xl font-extrabold text-[#172B4D]">
                          +€{diffPrice}
                        </span>
                        <span className="text-xs text-slate-400 line-through">
                          €{fullPrice}
                        </span>
                      </>
                    ) : (
                      <span className="text-2xl font-extrabold text-[#172B4D]">
                        €{fullPrice}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {baseCopy.eta}
                    </span>
                  </div>

                  {/* Vivid Customer-Outcome Benefits */}
                  <ul className="mt-3.5 space-y-2 border-t border-stone-200/80 pt-3.5">
                    {outcomes.map((line) => (
                      <li
                        key={line}
                        className="flex items-start gap-2 text-xs leading-snug text-slate-700"
                      >
                        <CheckCircle2
                          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                            isMax ? "text-[#2A6F4E]" : "text-[#B8873B]"
                          }`}
                          aria-hidden="true"
                        />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {!alreadyOwned && (
                  <div className="mt-4 pt-2">
                    <div
                      className={`flex items-center justify-center rounded-lg py-2 text-xs font-bold ${
                        isSelected
                          ? "bg-[#172B4D] text-white"
                          : "border border-stone-200 bg-white text-slate-700"
                      }`}
                    >
                      {isSelected
                        ? locale === "ru"
                          ? "✓ Выбрано"
                          : locale === "uk"
                            ? "✓ Обрано"
                            : "✓ Selected"
                        : locale === "ru"
                          ? "Выбрать этот пакет"
                          : locale === "uk"
                            ? "Обрати цей пакет"
                            : "Select this plan"}
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {!isUpgradeMode && (
          <p className="text-center text-[11px] font-medium text-slate-500">
            {u.upgradeLaterNote}
          </p>
        )}

        {/* Upload Certificates & Family Notes (collapsed by default to minimize checkout friction) */}
        <div
          className={`rounded-2xl border ${
            hasDocsOrGuesses
              ? "border-[#2A6F4E]/45 bg-[#EEF7F2]/40"
              : "border-[#B8873B]/40 bg-[#FDF8EE]/50"
          }`}
        >
          <button
            type="button"
            aria-expanded={showExtraContext}
            onClick={() => setShowExtraContext((prev) => !prev)}
            className="flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left transition hover:bg-white/50"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-bold text-[#172B4D] sm:text-sm">
                <Paperclip
                  className="h-4 w-4 shrink-0 text-[#2A6F4E]"
                  aria-hidden="true"
                />
                <span className="truncate">{p.contextSectionTitle}</span>
                {(visibleAttachments.length > 0 || notes.trim().length > 0) && (
                  <span className="shrink-0 rounded-full bg-[#2A6F4E]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#1E4F38]">
                    {visibleAttachments.length > 0
                      ? `${visibleAttachments.length}/${maxFiles}`
                      : "✓"}
                  </span>
                )}
              </div>
              <p className="mt-0.5 pl-6 text-[11px] text-slate-500">
                {u.docsOptionalHint}
              </p>
            </div>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 ${
                showExtraContext ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            />
          </button>

          {showExtraContext && (
            <div className="space-y-3 border-t border-stone-200/80 px-4 pb-4 pt-3">
              <div>
                <label
                  htmlFor={notesId}
                  className="flex items-center gap-1.5 text-xs font-semibold text-slate-700"
                >
                  <MessageSquareText
                    className="h-3.5 w-3.5 text-[#2A6F4E]"
                    aria-hidden="true"
                  />
                  <span>{p.notesLabel}</span>
                </label>
                <textarea
                  id={notesId}
                  rows={3}
                  maxLength={2500}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={p.notesPlaceholder}
                  className="roots-input mt-1.5 w-full resize-y rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm leading-relaxed text-[#172B4D] placeholder-slate-400 focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#172B4D]/15"
                />
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor={fileInputId}
                    className="flex items-center gap-1.5 text-xs font-semibold text-slate-700"
                  >
                    <FileText
                      className="h-3.5 w-3.5 text-[#172B4D]"
                      aria-hidden="true"
                    />
                    <span>{p.filesLabel(maxFiles)}</span>
                  </label>
                  <span className="font-mono text-[11px] font-semibold text-[#8A6120]">
                    {visibleAttachments.length} / {maxFiles}
                  </span>
                </div>

                <input
                  ref={fileInputRef}
                  id={fileInputId}
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  onChange={handleFilesSelected}
                  className="sr-only"
                />

                <button
                  type="button"
                  disabled={visibleAttachments.length >= maxFiles}
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-1.5 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-stone-400 bg-white px-3 py-2.5 text-xs font-semibold text-[#172B4D] transition hover:border-[#172B4D] hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Upload className="h-4 w-4 text-[#B8873B]" aria-hidden="true" />
                  <span>{p.filesButton}</span>
                </button>

                <p className="mt-1 text-[11px] text-slate-500">
                  {p.filesHint(maxFiles)}
                </p>

                {fileError && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-rose-700">
                    {fileError}
                  </p>
                )}

                {visibleAttachments.length > 0 && (
                  <ul className="mt-2 space-y-1.5">
                    {visibleAttachments.map((att, idx) => (
                      <li
                        key={`${att.name}-${idx}`}
                        className="flex items-center justify-between gap-2 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <FileText
                            className="h-3.5 w-3.5 shrink-0 text-[#2A6F4E]"
                            aria-hidden="true"
                          />
                          <span className="truncate font-medium text-[#172B4D]">
                            {att.name}
                          </span>
                          {att.sizeBytes && (
                            <span className="shrink-0 font-mono text-[10px] text-slate-400">
                              {formatBytes(att.sizeBytes)}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveAttachment(idx)}
                          aria-label={`Remove ${att.name}`}
                          className="rounded p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                <p className="mt-2 text-[10px] leading-snug text-slate-500">
                  {p.filesPrivacyNote}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Step 2: Currency, Payment Method, Email & Pay */}
        <div className="space-y-3 border-t border-stone-200 pt-4">
          <h3 className="text-sm font-extrabold text-[#172B4D] sm:text-base">
            {u.checkoutBoxTitle}
          </h3>

          {/* Currency & Method */}
          <div className="rounded-xl border border-stone-200 bg-[#F8F7F4] p-3.5">
            <div className="text-xs font-semibold text-[#172B4D]">
              {locale === "ru"
                ? "Способ и валюта оплаты"
                : locale === "uk"
                  ? "Спосіб та валюта оплати"
                  : "Payment Currency & Method"}
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(
                [
                  {
                    code: "EUR",
                    label: "EUR (€)",
                    sub:
                      locale === "ru"
                        ? "Карты ЕС / мира"
                        : locale === "uk"
                          ? "Картки ЄС / світу"
                          : "EU / Intl",
                  },
                  {
                    code: "RUB",
                    label: "RUB (₽)",
                    sub:
                      locale === "ru"
                        ? "Карты РФ / СБП"
                        : locale === "uk"
                          ? "Картки РФ / СБП"
                          : "MIR / SBP",
                  },
                  {
                    code: "USD",
                    label: "USD ($)",
                    sub: "Visa / MC",
                  },
                ] as const
              ).map((opt) => {
                const active = currency === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setCurrency(opt.code);
                      trackEvent("checkout_currency_changed", {
                        locale,
                        scanId,
                        currency: opt.code,
                        tier: effectiveTier,
                      });
                      if (opt.code === "EUR") {
                        setPaymentMethod((prev) =>
                          prev === "APPLE_PAY" || prev === "PAYPAL"
                            ? prev
                            : "CARD"
                        );
                      } else if (opt.code === "RUB") {
                        setPaymentMethod((prev) =>
                          prev === "SBP" ? "SBP" : "CARD"
                        );
                      } else {
                        setPaymentMethod("CARD");
                      }
                    }}
                    className={`rounded-lg border px-2.5 py-2 text-left transition ${
                      active
                        ? "border-[#172B4D] bg-white shadow-xs ring-1 ring-[#172B4D]/15"
                        : "border-stone-200 bg-white/70 hover:border-stone-300"
                    }`}
                  >
                    <div className="text-xs font-bold text-[#172B4D]">
                      {opt.label}
                    </div>
                    <div className="truncate text-[10px] text-slate-500">
                      {opt.sub}
                    </div>
                  </button>
                );
              })}
            </div>

            {currency === "EUR" && (
              <div className="mt-2.5 grid grid-cols-3 gap-2 border-t border-stone-200/80 pt-2.5">
                {(
                  [
                    {
                      id: "CARD",
                      label:
                        locale === "ru"
                          ? "Карта"
                          : locale === "uk"
                            ? "Картка"
                            : "Card",
                      sub: "Visa / MC",
                    },
                    { id: "APPLE_PAY", label: "Apple Pay", sub: "iOS / Mac" },
                    { id: "PAYPAL", label: "PayPal", sub: "Wallet" },
                  ] as const
                ).map((m) => {
                  const active = paymentMethod === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setPaymentMethod(m.id);
                        trackEvent("checkout_method_changed", {
                          locale,
                          scanId,
                          currency,
                          method: m.id,
                          tier: effectiveTier,
                        });
                      }}
                      className={`rounded-lg border px-2.5 py-2 text-left transition ${
                        active
                          ? "border-[#172B4D] bg-white shadow-xs ring-1 ring-[#172B4D]/15"
                          : "border-stone-200 bg-white/70 hover:border-stone-300"
                      }`}
                    >
                      <div className="text-xs font-bold text-[#172B4D]">
                        {m.label}
                      </div>
                      <div className="truncate text-[10px] text-slate-500">
                        {m.sub}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {currency === "RUB" && (
              <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-stone-200/80 pt-2.5">
                {(
                  [
                    {
                      id: "CARD",
                      label:
                        locale === "ru"
                          ? "Карта РФ"
                          : locale === "uk"
                            ? "Картка РФ"
                            : "RU Card",
                      sub: "МИР / Visa / MC",
                    },
                    {
                      id: "SBP",
                      label: locale === "en" ? "SBP" : "СБП",
                      sub: locale === "en" ? "QR / Bank App" : "По QR / банку",
                    },
                  ] as const
                ).map((m) => {
                  const active = paymentMethod === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setPaymentMethod(m.id);
                        trackEvent("checkout_method_changed", {
                          locale,
                          scanId,
                          currency,
                          method: m.id,
                          tier: effectiveTier,
                        });
                      }}
                      className={`rounded-lg border px-2.5 py-2 text-left transition ${
                        active
                          ? "border-[#172B4D] bg-white shadow-xs ring-1 ring-[#172B4D]/15"
                          : "border-stone-200 bg-white/70 hover:border-stone-300"
                      }`}
                    >
                      <div className="text-xs font-bold text-[#172B4D]">
                        {m.label}
                      </div>
                      <div className="truncate text-[10px] text-slate-500">
                        {m.sub}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Email */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor={emailId}
                className="flex items-center gap-1.5 text-xs font-bold text-[#172B4D]"
              >
                <Mail className="h-3.5 w-3.5 text-[#2A6F4E]" aria-hidden="true" />
                <span>{p.emailLabel}</span>
              </label>
              <LocalhostPrefillButton
                onPrefill={() => {
                  setEmail("test@rootsradar.cc");
                  setEmailError(null);
                  if (!notes.trim()) {
                    setNotes(
                      "По семейным рассказам бабушка родилась во Львове около 1932 года, девичья фамилия Ковальская."
                    );
                  }
                }}
              />
            </div>
            <p id={emailHintId} className="mt-0.5 text-[11px] text-slate-500">
              {p.emailHint}
            </p>
            <input
              ref={emailInputRef}
              id={emailId}
              name="email"
              type="email"
              required
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="done"
              value={email}
              aria-invalid={emailError ? "true" : "false"}
              aria-describedby={
                emailError ? `${emailHintId} ${emailErrorId}` : emailHintId
              }
              onChange={(e) => {
                setEmail(e.target.value);
                if (emailError) setEmailError(null);
              }}
              placeholder={p.emailPlaceholder}
              className={`roots-input mt-1.5 min-h-12 w-full rounded-xl border bg-white px-3.5 py-2.5 text-base text-[#172B4D] placeholder-slate-400 focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#172B4D]/15 ${
                emailError ? "border-rose-500" : "border-stone-300"
              }`}
            />
            {emailError && (
              <p
                id={emailErrorId}
                role="alert"
                className="mt-1 text-xs font-medium text-rose-700"
              >
                {emailError}
              </p>
            )}
          </div>

          {checkoutError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
            >
              {checkoutError}
            </div>
          )}

          {/* Honest 7-Day Quality Guarantee directly above CTA */}
          <div className="flex items-start gap-2.5 rounded-xl border border-[#2A6F4E]/35 bg-[#EEF7F2]/65 px-3.5 py-3">
            <ShieldCheck
              className="mt-0.5 h-5 w-5 shrink-0 text-[#2A6F4E]"
              aria-hidden="true"
            />
            <div className="text-xs leading-relaxed text-[#1E4F38]">
              <div className="font-extrabold">{u.guaranteeTitle}</div>
              <p className="mt-0.5 text-slate-700">{u.guaranteeBody}</p>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isUnlocking}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-6 py-4 text-sm font-bold text-white shadow-md shadow-[#172B4D]/15 transition hover:bg-[#1E3A68] disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
          >
            {isUnlocking ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>{p.processing}</span>
              </>
            ) : (
              <>
                <LockOpen className="h-4 w-4 shrink-0 text-[#E4B865]" aria-hidden="true" />
                <span>
                  {isUpgradeMode
                    ? p.upgradeCta(deltaEur)
                    : u.valuePayCta(
                        effectiveTier as "deep_archive" | "full_dossier",
                        TIER_PRICE_EUR[effectiveTier],
                        isGenealogy,
                        currency !== "EUR"
                          ? u.currencyRateHint(currency)
                          : undefined
                      )}
                </span>
              </>
            )}
          </button>

          <p className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-500">
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-[#2A6F4E]"
              aria-hidden="true"
            />
            <span>
              {p.guarantee}{" "}
              <Link href="/terms" className="underline hover:text-[#172B4D]">
                {locale === "ru"
                  ? "Условия использования"
                  : locale === "uk"
                    ? "Умови використання"
                    : "Terms"}
              </Link>{" "}
              {locale === "ru" ? "и" : locale === "uk" ? "та" : "&"}{" "}
              <Link href="/refund" className="underline hover:text-[#172B4D]">
                {locale === "ru"
                  ? "Политика возвратов"
                  : locale === "uk"
                    ? "Політика повернень"
                    : "Refund Policy"}
              </Link>
              .
            </span>
          </p>
        </div>
      </form>
    </section>
  );
}
