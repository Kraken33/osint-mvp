"use client";

import { useId, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Crown,
  Loader2,
  LockOpen,
  Mail,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { NativeDialog } from "@/components/NativeDialog";
import { COUNTRY_META } from "@/lib/i18n/translations";
import { TREE_TRANSLATIONS } from "@/lib/i18n/treeTranslations";
import {
  getUpgradeDeltaEur,
  TIER_PRICE_EUR,
  TIER_RANK,
  type PaidReportTier,
  type ReportTier,
} from "@/lib/tree/treeTypes";
import type { CountryCode, Locale } from "@/lib/types";

interface UnlockDialogProps {
  open: boolean;
  locale: Locale;
  isUnlocking: boolean;
  currentTier?: ReportTier;
  initialSelectedTier?: PaidReportTier;
  matchedCountries?: CountryCode[];
  onClose: () => void;
  onConfirmUnlock: (targetTier: PaidReportTier, email?: string) => void;
}

const PAID_DEEP_TIERS: PaidReportTier[] = ["deep_archive", "full_dossier"];

export function UnlockDialog({
  open,
  locale,
  isUnlocking,
  currentTier = "basic",
  initialSelectedTier,
  matchedCountries = [],
  onClose,
  onConfirmUnlock,
}: UnlockDialogProps) {
  const titleId = useId();
  const emailId = useId();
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
    return "deep_archive";
  })();

  const [selectedTier, setSelectedTier] = useState<PaidReportTier>(defaultTier);
  const [email, setEmail] = useState("");

  // Ensure selectedTier is always strictly higher than currentTier if available
  const effectiveTier: PaidReportTier =
    selectedTier !== "basic" && TIER_RANK[selectedTier] > TIER_RANK[currentTier]
      ? selectedTier
      : defaultTier;

  const deltaEur = getUpgradeDeltaEur(currentTier, effectiveTier);
  const needsEmailHint = true;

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
                onClick={() => setSelectedTier(tierId)}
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
                            : "bg-[#FDF8EE] text-[#8A6120] border border-[#B8873B]/40"
                        }`}
                      >
                        {isMax ? (
                          <Crown className="h-2.5 w-2.5" aria-hidden="true" />
                        ) : (
                          <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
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

        {/* Optional Email Capture for Background Deep Research (€10 / €20) */}
        {needsEmailHint && (
          <div className="mt-4 rounded-xl border border-stone-200 bg-[#F8F7F4] p-3.5">
            <label
              htmlFor={emailId}
              className="flex items-center gap-1.5 text-xs font-semibold text-[#172B4D]"
            >
              <Mail className="h-3.5 w-3.5 text-[#2A6F4E]" aria-hidden="true" />
              <span>{p.emailLabel}</span>
            </label>
            <input
              id={emailId}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={p.emailPlaceholder}
              className="roots-input mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-[#172B4D] placeholder-slate-400 focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#172B4D]/15"
            />
            <p className="mt-1 text-[11px] text-slate-500">{p.emailHint}</p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-5 flex flex-col gap-2 sm:flex-row-reverse sm:items-center">
          <button
            type="button"
            autoFocus
            disabled={isUnlocking || deltaEur <= 0}
            onClick={() => onConfirmUnlock(effectiveTier, email.trim() || undefined)}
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
                  {isUpgradeMode
                    ? p.upgradeCta(deltaEur)
                    : p.payCta(deltaEur)}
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
      </div>
    </NativeDialog>
  );
}
