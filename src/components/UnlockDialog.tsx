"use client";

import { useId } from "react";
import { CheckCircle2, Loader2, LockOpen, ShieldCheck, X } from "lucide-react";
import { NativeDialog } from "@/components/NativeDialog";
import { COUNTRY_META } from "@/lib/i18n/translations";
import { TREE_TRANSLATIONS } from "@/lib/i18n/treeTranslations";
import type { CountryCode, Locale } from "@/lib/types";

interface UnlockDialogProps {
  open: boolean;
  locale: Locale;
  isUnlocking: boolean;
  matchedCountries?: CountryCode[];
  onClose: () => void;
  onConfirmUnlock: () => void;
}

export function UnlockDialog({
  open,
  locale,
  isUnlocking,
  matchedCountries = [],
  onClose,
  onConfirmUnlock,
}: UnlockDialogProps) {
  const titleId = useId();
  const t = TREE_TRANSLATIONS[locale];
  const m = t.unlockModal;

  return (
    <NativeDialog
      open={open}
      onClose={onClose}
      ariaLabelledBy={titleId}
      maxWidthClass="max-w-lg"
    >
      <div className="p-5 pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] sm:p-6">
        <div
          aria-hidden="true"
          className="mx-auto mb-3.5 h-1 w-10 rounded-full bg-stone-300 sm:hidden"
        />
        <div className="mb-4 flex items-start justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B8873B]/35 bg-[#FDF8EE] px-3 py-1 text-xs font-bold tracking-wider text-[#8A6120]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#B8873B]" aria-hidden="true" />
            {m.badge}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label={locale === "ru" ? "Закрыть" : locale === "uk" ? "Закрити" : "Close"}
            className="icon-hit-target rounded-lg p-1.5 text-slate-400 transition hover:bg-stone-100 hover:text-[#172B4D]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <h1 id={titleId} className="text-xl font-bold text-[#172B4D] sm:text-2xl">
          {m.title}
        </h1>
        <p className="mt-2 text-sm text-slate-600">{m.subtitle}</p>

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

        <ul className="mt-4 space-y-2.5 rounded-xl border border-stone-200 bg-[#F8F7F4] p-4">
          {m.includes.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2.5 text-xs leading-relaxed text-[#172B4D] sm:text-sm"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2A6F4E]" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            autoFocus
            disabled={isUnlocking}
            onClick={onConfirmUnlock}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-[#172B4D]/15 transition hover:bg-[#1E3A68] disabled:opacity-60"
          >
            {isUnlocking ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{m.processing}</span>
              </>
            ) : (
              <>
                <LockOpen className="h-4 w-4" />
                <span>{m.payButton}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-stone-50 hover:text-[#172B4D]"
          >
            {m.cancelButton}
          </button>
        </div>

        <p className="mt-3 text-center text-[11px] text-slate-500">
          {m.guarantee}
        </p>
      </div>
    </NativeDialog>
  );
}
