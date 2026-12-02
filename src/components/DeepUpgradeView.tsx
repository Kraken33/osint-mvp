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
  Minus,
  Paperclip,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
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
import type { Locale } from "@/lib/types";

interface DeepUpgradeViewProps {
  locale: Locale;
  scanId?: string;
  intent: UserIntent;
  hasDocsOrGuesses: boolean;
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
  const notesId = useId();
  const fileInputId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);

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
    return "deep_archive";
  })();

  const [activeTab, setActiveTab] = useState<PreviewTabId>(
    hasDocsOrGuesses ? "ocr" : "letter"
  );
  const [selectedTier, setSelectedTier] = useState<PaidReportTier>(defaultTier);
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [currency, setCurrency] = useState<LavaCurrency>("EUR");
  const [paymentMethod, setPaymentMethod] = useState<LavaPaymentMethod>("CARD");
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
  const sampleCountry = teaser.matchedCountries[0] ?? "PL";
  const sampleCountryMeta = COUNTRY_META[sampleCountry];

  const handleSelectTier = (tierId: PaidReportTier) => {
    setSelectedTier(tierId);
    setFileError(null);
    trackEvent("tier_switched", { locale, tier: tierId, source: "inline_screen" });
    const limit = TIER_MAX_FILES[tierId];
    if (attachments.length > limit) {
      setAttachments((prev) => prev.slice(0, limit));
    }
  };

  const handleTabClick = (tab: PreviewTabId) => {
    setActiveTab(tab);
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
    const userContext: UserResearchContextInput | undefined =
      cleanNotes || visibleAttachments.length > 0
        ? {
            notes: cleanNotes || undefined,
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

  const spotlightTitle = hasDocsOrGuesses
    ? u.docsSpotlightTitle
    : isGenealogy
      ? u.genealogySpotlightTitle
      : u.archivesSpotlightTitle;

  const spotlightSub = hasDocsOrGuesses
    ? u.docsSpotlightSub
    : isGenealogy
      ? u.genealogySpotlightSub
      : u.archivesSpotlightSub;

  const spotlightBullets = hasDocsOrGuesses
    ? u.docsSpotlightBullets
    : u.archivesSpotlightBullets;

  const tabItems: Array<{ id: PreviewTabId; label: string }> = [
    ...(hasDocsOrGuesses
      ? [
          { id: "ocr" as const, label: u.previewTabs.ocr },
          { id: "letter" as const, label: u.previewTabs.letter },
          { id: "town" as const, label: u.previewTabs.town },
          { id: "roadmap" as const, label: u.previewTabs.roadmap },
        ]
      : [
          { id: "letter" as const, label: u.previewTabs.letter },
          { id: "town" as const, label: u.previewTabs.town },
          { id: "ocr" as const, label: u.previewTabs.ocr },
          { id: "roadmap" as const, label: u.previewTabs.roadmap },
        ]),
  ];

  return (
    <section className="mx-auto max-w-4xl space-y-6">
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
          <span>
            {hasDocsOrGuesses
              ? u.docsSpotlightBadge
              : u.archivesSpotlightBadge}
          </span>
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
      </div>

      {/* 2. INTERACTIVE LIVE SAMPLE PREVIEW TABS (PERSONALIZED!) */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-base font-bold text-[#172B4D] sm:text-lg">
          {u.previewSectionTitle}
        </h2>
        <p className="mt-1 text-xs text-slate-600">{u.previewSectionSub}</p>

        {/* Single-row horizontally scrollable tablist with underline indicator */}
        <div
          role="tablist"
          aria-label={u.previewSectionTitle}
          className="mt-4 flex gap-1 overflow-x-auto border-b border-stone-200 pb-px"
        >
          {tabItems.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`preview-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => handleTabClick(tab.id)}
                className={`relative shrink-0 px-3.5 py-2.5 text-xs font-bold whitespace-nowrap transition ${
                  selected
                    ? "text-[#172B4D] after:absolute after:inset-x-0 after:bottom-0 after:border-b-[3px] after:border-[#172B4D]"
                    : "text-slate-500 hover:text-[#172B4D]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Panels */}
        <div className="mt-4">
          {activeTab === "letter" && (
            <div
              role="tabpanel"
              aria-labelledby="preview-tab-letter"
              tabIndex={0}
              className="rounded-xl border border-stone-200 bg-[#F8F7F4] p-4"
            >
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
          )}

          {activeTab === "town" && (
            <div
              role="tabpanel"
              aria-labelledby="preview-tab-town"
              tabIndex={0}
              className="rounded-xl border border-stone-200 bg-[#F8F7F4] p-4 space-y-2.5"
            >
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
                  €5 Deep Archive
                </span>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2 text-xs">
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
                      ? "6 закрытых архивных баз"
                      : locale === "uk"
                        ? "6 закритих архівних баз"
                        : "6 pre-filled gated portals"}
                  </div>
                  <p className="mt-1 text-slate-600">
                    {locale === "ru"
                      ? `Готовые запросы с фамилией ${sampleSurname} в Yad Vashem, Arolsen Archives, JewishGen, CompGen 1890, Память Народа и OpenList.`
                      : locale === "uk"
                        ? `Готові запити з прізвищем ${sampleSurname} у Yad Vashem, Arolsen Archives, JewishGen, CompGen 1890, Память Народа та OpenList.`
                        : `Ready queries for ${sampleSurname} across Yad Vashem, Arolsen Archives, JewishGen, CompGen 1890, Pamyat Naroda, and OpenList.`}
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === "ocr" && (
            <div
              role="tabpanel"
              aria-labelledby="preview-tab-ocr"
              tabIndex={0}
              className="rounded-xl border border-[#2A6F4E]/30 bg-[#EEF7F2]/50 p-4 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#172B4D]">
                  📄{" "}
                  {locale === "ru"
                    ? "Пример разбора старой справки (AI Vision OCR)"
                    : locale === "uk"
                      ? "Приклад розбору старої довідки (AI Vision OCR)"
                      : "Sample Certificate Review (AI Vision OCR)"}
                </span>
                <span className="rounded-full border border-[#2A6F4E]/40 bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#1E4F38]">
                  {locale === "ru"
                    ? "До 2 файлов (€5) / До 5 (€15)"
                    : locale === "uk"
                      ? "До 2 файлів (€5) / До 5 (€15)"
                      : "Up to 2 files (€5) / 5 (€15)"}
                </span>
              </div>
              <div className="rounded-lg border border-stone-200 bg-white p-3.5 text-xs space-y-1.5">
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
                <p className="text-slate-600 leading-relaxed">
                  {locale === "ru"
                    ? "ИИ читает старые печати ЗАГС и почерк, проверяет расхождения в буквах фамилии и оценивает каждую вашу семейную гипотезу (Правдоподобно / Нужна архивная проверка / Есть несостыковка)."
                    : locale === "uk"
                      ? "ШІ читає старі печатки РАЦС і почерк, перевіряє розбіжності в літерах прізвища та оцінює кожну сімейну гіпотезу."
                      : "AI transcribes old stamps and handwriting, flags surname spelling mismatches, and scores each family hypothesis against historical borders."}
                </p>
              </div>
            </div>
          )}

          {activeTab === "roadmap" && (
            <div
              role="tabpanel"
              aria-labelledby="preview-tab-roadmap"
              tabIndex={0}
              className="rounded-xl border border-stone-200 bg-[#F8F7F4] p-4 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#172B4D]">
                  🗺️{" "}
                  {isGenealogy
                    ? locale === "ru"
                      ? "Пошаговый план восстановления родословной (PDF)"
                      : locale === "uk"
                        ? "Покроковий план відновлення родоводу (PDF)"
                        : "Step-by-step Genealogy Expansion Plan (PDF)"
                    : locale === "ru"
                      ? "Правовой аудит 2026 + Дорожная карта на 6–12 мес. (PDF)"
                      : locale === "uk"
                        ? "Правовий аудит 2026 + Дорожня карта на 6–12 міс. (PDF)"
                        : "2026 Legal Audit + 6–12 Month Roadmap (PDF)"}
                </span>
                <span className="rounded-full bg-[#172B4D] px-2.5 py-0.5 text-[10px] font-bold text-white">
                  €15 Full Dossier
                </span>
              </div>
              <ol className="space-y-1.5 text-xs text-slate-700">
                <li className="rounded-lg border border-stone-200 bg-white px-3 py-2">
                  <strong className="text-[#172B4D]">1. </strong>
                  {isGenealogy
                    ? locale === "ru"
                      ? "Полная хронологическая цепочка актов ЗАГС и метрических книг назад до XIX века."
                      : "Complete civil & parish vital-record chain back toward the 19th century."
                    : locale === "ru"
                      ? "Проверка реальных блокеров 2026 года (год рождения, колено родства, языковой экзамен)."
                      : "Audit of 2026 legal blockers (birth-year cutoffs, generational limits, language rules)."}
                </li>
                <li className="rounded-lg border border-stone-200 bg-white px-3 py-2">
                  <strong className="text-[#172B4D]">2. </strong>
                  {locale === "ru"
                    ? "Пошаговый план действий по месяцам (что запросить первым, где ставить апостиль, каких ошибок избежать) + готовый PDF для печати."
                    : locale === "uk"
                      ? "Покроковий план дій по місяцях (що замовити першим, де ставити апостиль, яких помилок уникнути) + PDF для друку."
                      : "Month-by-month action plan (what to request first, apostille order, common pitfalls) + printable PDF dossier."}
                </li>
              </ol>
            </div>
          )}
        </div>
      </div>

      {/* 3. CRYSTAL-CLEAR COMPARISON TABLE */}
      <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-base font-bold text-[#172B4D] sm:text-lg">
          {u.compareTitle}
        </h2>

        <table className="mt-4 w-full min-w-[520px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-stone-200">
              <th className="py-2.5 pr-3 font-bold text-slate-500" />
              <th className="px-3 py-2.5 text-center font-bold text-slate-600">
                <div>{u.compareFreeHeader}</div>
                <div className="text-[10px] font-semibold text-[#2A6F4E]">
                  {u.compareFreeTag}
                </div>
              </th>
              <th className="rounded-t-xl bg-[#FDF8EE] px-3 py-2.5 text-center font-extrabold text-[#8A6120]">
                <div>€5</div>
                <div className="text-[10px] font-semibold">Deep Archive</div>
              </th>
              <th className="px-3 py-2.5 text-center font-extrabold text-[#172B4D]">
                <div>€15</div>
                <div className="text-[10px] font-semibold">Full Dossier</div>
              </th>
            </tr>
          </thead>
          <tbody>
            {u.compareRows.map((row) => (
              <tr key={row.label} className="border-b border-stone-100">
                <td className="py-2.5 pr-3 font-medium text-[#172B4D]">
                  {row.label}
                </td>
                {[row.free, row.deep, row.dossier].map((val, idx) => (
                  <td
                    key={idx}
                    className={`px-3 py-2.5 text-center ${
                      idx === 1 ? "bg-[#FDF8EE]/50" : ""
                    }`}
                  >
                    {val === true ? (
                      <CheckCircle2
                        className="mx-auto h-4 w-4 text-[#2A6F4E]"
                        aria-label="Included"
                      />
                    ) : val === false ? (
                      <Minus
                        className="mx-auto h-4 w-4 text-stone-300"
                        aria-label="Not included"
                      />
                    ) : (
                      <span className="font-bold text-[#172B4D]">{val}</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 4. INLINE TIER SELECTION + OPTIONAL DOCS/NOTES + LAVA.TOP CHECKOUT */}
      <form
        onSubmit={handleSubmitCheckout}
        noValidate
        className="space-y-5 rounded-2xl border-2 border-[#172B4D]/25 bg-white p-5 shadow-xl shadow-stone-900/5 sm:p-7"
      >
        <h2 className="text-base font-extrabold text-[#172B4D] sm:text-lg">
          {u.choosePlanTitle}
        </h2>

        {/* Tier Cards (€5 / €15) */}
        <div className="grid gap-3 md:grid-cols-2">
          {PAID_DEEP_TIERS.map((tierId) => {
            const baseCopy = p.tiers[tierId];
            const tierName = isGenealogy
              ? u.genealogyTierNames[
                  tierId as "deep_archive" | "full_dossier"
                ].name
              : baseCopy.name;
            const tierTagline = isGenealogy
              ? u.genealogyTierNames[
                  tierId as "deep_archive" | "full_dossier"
                ].tagline
              : baseCopy.tagline;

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
                className={`relative flex flex-col justify-between rounded-2xl border-2 p-4 text-left transition ${
                  alreadyOwned
                    ? "cursor-default border-stone-200 bg-stone-50 opacity-65"
                    : isSelected
                      ? "border-[#172B4D] bg-[#F8F7F4] ring-2 ring-[#172B4D]/15 shadow-md"
                      : "border-stone-200 bg-white hover:border-[#B8873B]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-[#172B4D] sm:text-base">
                      {tierName}
                    </span>
                    {alreadyOwned ? (
                      <span className="rounded-full bg-[#EEF7F2] px-2 py-0.5 text-[10px] font-bold text-[#2A6F4E]">
                        {p.includedLabel}
                      </span>
                    ) : baseCopy.badge ? (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          isMax
                            ? "bg-[#172B4D] text-white"
                            : "border border-[#B8873B]/40 bg-[#FDF8EE] text-[#8A6120]"
                        }`}
                      >
                        {isMax ? (
                          <Crown className="h-2.5 w-2.5" aria-hidden="true" />
                        ) : (
                          <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                        )}
                        {baseCopy.badge}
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
                </div>

                {!alreadyOwned && (
                  <div className="mt-3 pt-2">
                    <div
                      className={`flex items-center justify-center rounded-lg py-1.5 text-xs font-bold ${
                        isSelected
                          ? "bg-[#172B4D] text-white"
                          : "border border-stone-200 bg-stone-50 text-slate-600"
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

        {/* Upload Certificates & Family Notes (auto-open when user answered YES!) */}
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
            <div className="flex min-w-0 items-center gap-2 text-xs font-bold text-[#172B4D] sm:text-sm">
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
                      onClick={() => setPaymentMethod(m.id)}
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
                      onClick={() => setPaymentMethod(m.id)}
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
            <label
              htmlFor={emailId}
              className="flex items-center gap-1.5 text-xs font-bold text-[#172B4D]"
            >
              <Mail className="h-3.5 w-3.5 text-[#2A6F4E]" aria-hidden="true" />
              <span>{p.emailLabel}</span>
            </label>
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
              aria-invalid={emailError ? "true" : undefined}
              onChange={(e) => {
                setEmail(e.target.value);
                if (emailError) setEmailError(null);
              }}
              placeholder={p.emailPlaceholder}
              className={`roots-input mt-1.5 min-h-12 w-full rounded-xl border bg-white px-3.5 py-2.5 text-base text-[#172B4D] placeholder-slate-400 focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#172B4D]/15 ${
                emailError ? "border-rose-500" : "border-stone-300"
              }`}
            />
            <p className="mt-1 text-[11px] text-slate-500">{p.emailHint}</p>
            {emailError && (
              <p role="alert" className="mt-1 text-xs font-medium text-rose-700">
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
                <LockOpen className="h-4 w-4 text-[#E4B865]" aria-hidden="true" />
                <span>
                  {isUpgradeMode
                    ? p.upgradeCta(deltaEur)
                    : p.payCta(TIER_PRICE_EUR[effectiveTier])}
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
                Terms
              </Link>{" "}
              &amp;{" "}
              <Link href="/refund" className="underline hover:text-[#172B4D]">
                Refund Policy
              </Link>
              .
            </span>
          </p>
        </div>
      </form>
    </section>
  );
}
