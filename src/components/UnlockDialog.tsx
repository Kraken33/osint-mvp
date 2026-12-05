"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  Crown,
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
  X,
} from "lucide-react";
import { LocalhostPrefillButton } from "@/components/LocalhostPrefillButton";
import { NativeDialog } from "@/components/NativeDialog";
import { trackEvent } from "@/lib/analytics/track";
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
  type UserAttachmentPayload,
  type UserResearchContextInput,
} from "@/lib/tree/treeTypes";
import type { CountryCode, Locale } from "@/lib/types";

interface UnlockDialogProps {
  open: boolean;
  locale: Locale;
  isUnlocking: boolean;
  checkoutError?: string | null;
  currentTier?: ReportTier;
  initialSelectedTier?: PaidReportTier;
  matchedCountries?: CountryCode[];
  onClose: () => void;
  onConfirmUnlock: (
    targetTier: PaidReportTier,
    email: string,
    currency: LavaCurrency,
    paymentMethod: LavaPaymentMethod | undefined,
    userContext?: UserResearchContextInput
  ) => void;
}

const PAID_DEEP_TIERS: PaidReportTier[] = ["deep_archive", "full_dossier"];

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

const MAX_FILE_BYTES = 4 * 1024 * 1024; // 4 MB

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

export function UnlockDialog({
  open,
  locale,
  isUnlocking,
  checkoutError,
  currentTier = "basic",
  initialSelectedTier,
  matchedCountries = [],
  onClose,
  onConfirmUnlock,
}: UnlockDialogProps) {
  const titleId = useId();
  const emailId = useId();
  const notesId = useId();
  const fileInputId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const t = TREE_TRANSLATIONS[locale];
  const p = t.pricing;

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
    return "full_dossier";
  })();

  const [selectedTier, setSelectedTier] = useState<PaidReportTier>(defaultTier);
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [currency, setCurrency] = useState<LavaCurrency>("EUR");
  const [paymentMethod, setPaymentMethod] = useState<LavaPaymentMethod>("CARD");
  const [showExtraContext, setShowExtraContext] = useState(false);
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

  const handleSelectTier = (tierId: PaidReportTier) => {
    setSelectedTier(tierId);
    setFileError(null);
    trackEvent("tier_switched", { locale, tier: tierId });
    const limit = TIER_MAX_FILES[tierId];
    if (attachments.length > limit) {
      setAttachments((prev) => prev.slice(0, limit));
    }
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

  const handleConfirm = () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setEmailError(
        locale === "ru"
          ? "Введите корректный email для чека и ссылки на отчёт."
          : locale === "uk"
            ? "Введіть коректний email для чека та посилання на звіт."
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

  return (
    <NativeDialog
      open={open}
      onClose={onClose}
      ariaLabelledBy={titleId}
      maxWidthClass="max-w-3xl"
    >
      <div className="p-5 pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] sm:p-6">
        <div
          aria-hidden="true"
          className="mx-auto mb-3.5 h-1 w-10 rounded-full bg-stone-300 sm:hidden"
        />

        {/* Header */}
        <div className="mb-3 flex items-start justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B8873B]/35 bg-[#FDF8EE] px-3 py-1 text-[11px] font-bold tracking-wider text-[#8A6120]">
            <ShieldCheck
              className="h-3.5 w-3.5 text-[#B8873B]"
              aria-hidden="true"
            />
            {isUpgradeMode ? p.upgradeModalBadge : p.modalBadge}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label={
              locale === "ru"
                ? "Закрыть"
                : locale === "uk"
                  ? "Закрити"
                  : "Close"
            }
            className="icon-hit-target rounded-lg p-1.5 text-slate-400 transition hover:bg-stone-100 hover:text-[#172B4D]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <h1 id={titleId} className="text-xl font-bold text-[#172B4D] sm:text-2xl">
          {isUpgradeMode ? p.upgradeModalTitle : p.modalTitle}
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
          {isUpgradeMode ? p.upgradeModalSubtitle : p.modalSubtitle}
        </p>

        {matchedCountries.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {matchedCountries.map((code) => {
              const meta = COUNTRY_META[code];
              return (
                <span
                  key={code}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.accent}`}
                >
                  <span>{meta.flag}</span>
                  <span>{meta.names[locale]}</span>
                </span>
              );
            })}
          </div>
        )}

        {/* 2-Tier Deep Research Pricing Grid (€10 / €20) */}
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {PAID_DEEP_TIERS.map((tierId) => {
            const copy = p.tiers[tierId];
            const alreadyOwned = TIER_RANK[currentTier] >= TIER_RANK[tierId];
            const isSelected = !alreadyOwned && effectiveTier === tierId;
            const fullPrice = TIER_PRICE_EUR[tierId];
            const diffPrice = getUpgradeDeltaEur(currentTier, tierId);
            const isPopular = tierId === "deep_archive";
            const isMax = tierId === "full_dossier";

            return (
              <button
                key={tierId}
                type="button"
                disabled={alreadyOwned}
                onClick={() => handleSelectTier(tierId)}
                aria-pressed={isSelected}
                className={`relative flex flex-col justify-between rounded-2xl border p-4 text-left transition ${
                  alreadyOwned
                    ? "cursor-default border-stone-200 bg-stone-50/80 opacity-65"
                    : isSelected
                      ? "border-[#172B4D] bg-[#F8F7F4] ring-2 ring-[#172B4D]/20 shadow-md"
                      : isPopular
                        ? "border-[#B8873B]/50 bg-white hover:border-[#172B4D]/60"
                        : "border-stone-200 bg-white hover:border-stone-400"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#172B4D]">
                      {copy.name}
                    </span>
                    {alreadyOwned ? (
                      <span className="rounded-full bg-[#EEF7F2] px-2 py-0.5 text-[10px] font-bold text-[#2A6F4E]">
                        {p.includedLabel}
                      </span>
                    ) : copy.badge ? (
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
                          <Sparkles
                            className="h-2.5 w-2.5"
                            aria-hidden="true"
                          />
                        )}
                        {copy.badge}
                      </span>
                    ) : null}
                  </div>

                  <p className="mt-1 text-[11px] font-medium text-slate-500">
                    {copy.tagline}
                  </p>

                  {/* Price row */}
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
                  </div>

                  <div className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-slate-500">
                    <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>{copy.eta}</span>
                  </div>

                  <ul className="mt-3 space-y-1.5 border-t border-stone-200 pt-3">
                    {copy.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-1.5 text-[11px] leading-snug text-slate-700"
                      >
                        <CheckCircle2
                          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                            isSelected ? "text-[#2A6F4E]" : "text-slate-400"
                          }`}
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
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
                          ? "Выбрано"
                          : locale === "uk"
                            ? "Обрано"
                            : "Selected"
                        : locale === "ru"
                          ? "Выбрать"
                          : locale === "uk"
                            ? "Обрати"
                            : "Select"}
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Paid Advantage: Collapsible Family Hypotheses & Historical Certificates Upload */}
        <div className="mt-4 rounded-2xl border border-[#B8873B]/40 bg-[#FDF8EE]/60">
          <button
            type="button"
            aria-expanded={showExtraContext}
            onClick={() => {
              setShowExtraContext((prev) => {
                if (!prev) {
                  trackEvent("attachments_section_opened", {
                    locale,
                    tier: effectiveTier,
                  });
                }
                return !prev;
              });
            }}
            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[#FDF8EE] rounded-2xl"
          >
            <div className="flex min-w-0 items-center gap-2 text-xs font-bold text-[#172B4D]">
              <Paperclip
                className="h-4 w-4 shrink-0 text-[#B8873B]"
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
            <div className="space-y-3 border-t border-[#B8873B]/25 px-4 pb-4 pt-3">
              {/* Family notes / guesses textarea */}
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
                  className="roots-input mt-1.5 w-full resize-y rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs leading-relaxed text-[#172B4D] placeholder-slate-400 focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#172B4D]/15 sm:text-sm"
                />
              </div>

              {/* Certificates / PDF / Image uploader */}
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
                  className="mt-1.5 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-stone-400 bg-white px-3 py-2.5 text-xs font-semibold text-[#172B4D] transition hover:border-[#172B4D] hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50"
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

        {/* Payment Currency Selector (EUR / RUB / USD via Lava.top) */}
        <div className="mt-3 rounded-xl border border-stone-200 bg-[#F8F7F4] p-3.5">
          <div className="text-xs font-semibold text-[#172B4D]">
            {locale === "ru"
              ? "Способ и валюта оплаты"
              : locale === "uk"
                ? "Валюта оплати"
                : "Payment Currency"}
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
                        : "EU / Intl Cards",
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
                  sub:
                    locale === "ru"
                      ? "Visa / Mastercard"
                      : locale === "uk"
                        ? "Visa / Mastercard"
                        : "Visa / Mastercard",
                },
              ] as const
            ).map((opt) => {
              const active = currency === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => {
                    setCurrency(opt.code);
                    if (opt.code === "EUR") {
                      setPaymentMethod((prev) =>
                        prev === "APPLE_PAY" || prev === "PAYPAL" ? prev : "CARD"
                      );
                    } else if (opt.code === "RUB") {
                      setPaymentMethod((prev) => (prev === "SBP" ? "SBP" : "CARD"));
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
          {/* Payment Method Selector per Currency (Lava.top API v3) */}
          {currency === "EUR" && (
            <div className="mt-2.5 border-t border-stone-200/80 pt-2.5">
              <div className="text-[11px] font-semibold text-slate-600">
                {locale === "ru"
                  ? "Способ оплаты (EUR)"
                  : locale === "uk"
                    ? "Спосіб оплати (EUR)"
                    : "Payment Method (EUR)"}
              </div>
              <div className="mt-1.5 grid grid-cols-3 gap-2">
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
                      sub: "Visa / Mastercard",
                    },
                    {
                      id: "APPLE_PAY",
                      label: "Apple Pay",
                      sub: "Safari / iOS / Mac",
                    },
                    {
                      id: "PAYPAL",
                      label: "PayPal",
                      sub:
                        locale === "ru"
                          ? "Кошелёк / карты"
                          : locale === "uk"
                            ? "Гаманець / картки"
                            : "Wallet / Cards",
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
            </div>
          )}

          {currency === "RUB" && (
            <div className="mt-2.5 border-t border-stone-200/80 pt-2.5">
              <div className="text-[11px] font-semibold text-slate-600">
                {locale === "ru"
                  ? "Способ оплаты (RUB)"
                  : locale === "uk"
                    ? "Спосіб оплати (RUB)"
                    : "Payment Method (RUB)"}
              </div>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {(
                  [
                    {
                      id: "CARD",
                      label:
                        locale === "ru"
                          ? "Карта РФ"
                          : locale === "uk"
                            ? "Картка РФ"
                            : "RU Bank Card",
                      sub: "МИР / Visa / MC",
                    },
                    {
                      id: "SBP",
                      label: locale === "en" ? "SBP (Fast Pay)" : "СБП",
                      sub:
                        locale === "en"
                          ? "QR / Bank App"
                          : "По QR / приложению банка",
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
            </div>
          )}

          {currency !== "EUR" && (
            <p className="mt-1.5 text-[11px] text-slate-500">
              {locale === "ru"
                ? "Итоговая сумма в выбранной валюте автоматически рассчитывается платёжной системой Lava.top по текущему курсу."
                : locale === "uk"
                  ? "Підсумкова сума у вибраній валюті автоматично конвертується системою Lava.top за поточним курсом."
                  : "Final amount in the selected currency is automatically converted by Lava.top at the live exchange rate."}
            </p>
          )}
        </div>

        {/* Required Email for Lava.top Checkout & Report Link */}
        <div className="mt-3 rounded-xl border border-stone-200 bg-[#F8F7F4] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor={emailId}
              className="flex items-center gap-1.5 text-xs font-semibold text-[#172B4D]"
            >
              <Mail className="h-3.5 w-3.5 text-[#2A6F4E]" aria-hidden="true" />
              <span>{p.emailLabel}</span>
              <span className="text-rose-600">*</span>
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
          <input
            ref={emailInputRef}
            id={emailId}
            type="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (emailError) setEmailError(null);
            }}
            placeholder={p.emailPlaceholder}
            className="roots-input mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-[#172B4D] placeholder-slate-400 focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#172B4D]/15"
          />
          {emailError ? (
            <p className="mt-1 text-xs font-medium text-rose-700">
              {emailError}
            </p>
          ) : (
            <p className="mt-1 text-[11px] text-slate-500">{p.emailHint}</p>
          )}
        </div>

        {checkoutError && (
          <div
            role="alert"
            className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
          >
            {checkoutError}
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-5 flex flex-col gap-2 sm:flex-row-reverse sm:items-center">
          <button
            type="button"
            autoFocus
            disabled={isUnlocking || deltaEur <= 0}
            onClick={handleConfirm}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-[#172B4D]/15 transition hover:bg-[#1E3A68] disabled:opacity-60 sm:flex-1"
          >
            {isUnlocking ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>{p.processing}</span>
              </>
            ) : (
              <>
                <LockOpen className="h-4 w-4" aria-hidden="true" />
                <span>
                  {isUpgradeMode ? p.upgradeCta(deltaEur) : p.payCta(deltaEur)}
                </span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl border border-stone-300 bg-white px-5 py-3 text-xs font-semibold text-slate-600 transition hover:bg-stone-50 hover:text-[#172B4D] sm:w-auto"
          >
            {p.cancelButton}
          </button>
        </div>

        <p className="mt-3 text-center text-[11px] text-slate-500">
          {p.guarantee}
        </p>

        <p className="mt-2 text-center text-[11px] text-slate-400">
          {locale === "ru" ? (
            <>
              Нажимая оплатить, вы соглашаетесь с{" "}
              <Link
                href="/terms"
                target="_blank"
                className="underline hover:text-[#172B4D]"
              >
                Условиями использования
              </Link>
              ,{" "}
              <Link
                href="/privacy"
                target="_blank"
                className="underline hover:text-[#172B4D]"
              >
                Политикой конфиденциальности
              </Link>{" "}
              и{" "}
              <Link
                href="/refund"
                target="_blank"
                className="underline hover:text-[#172B4D]"
              >
                Политикой возвратов
              </Link>
              .
            </>
          ) : locale === "uk" ? (
            <>
              Продовжуючи, ви погоджуєтесь з{" "}
              <Link
                href="/terms"
                target="_blank"
                className="underline hover:text-[#172B4D]"
              >
                Умовами використання
              </Link>
              ,{" "}
              <Link
                href="/privacy"
                target="_blank"
                className="underline hover:text-[#172B4D]"
              >
                Політикою конфіденційності
              </Link>{" "}
              та{" "}
              <Link
                href="/refund"
                target="_blank"
                className="underline hover:text-[#172B4D]"
              >
                Політикою повернення
              </Link>
              .
            </>
          ) : (
            <>
              By continuing, you agree to our{" "}
              <Link
                href="/terms"
                target="_blank"
                className="underline hover:text-[#172B4D]"
              >
                Terms of Service
              </Link>
              ,{" "}
              <Link
                href="/privacy"
                target="_blank"
                className="underline hover:text-[#172B4D]"
              >
                Privacy Policy
              </Link>
              , and{" "}
              <Link
                href="/refund"
                target="_blank"
                className="underline hover:text-[#172B4D]"
              >
                Refund Policy
              </Link>
              .
            </>
          )}
        </p>
      </div>
    </NativeDialog>
  );
}
