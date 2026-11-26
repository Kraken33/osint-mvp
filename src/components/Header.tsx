"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ShieldCheck, Trees } from "lucide-react";
import { LANDING_TRANSLATIONS } from "@/lib/i18n/landingTranslations";
import { TREE_TRANSLATIONS } from "@/lib/i18n/treeTranslations";
import type { Locale } from "@/lib/types";

interface HeaderProps {
  locale: Locale;
  onLocaleChange: (loc: Locale) => void;
}

export function Header({ locale, onLocaleChange }: HeaderProps) {
  const pathname = usePathname();
  const isLanding = pathname === "/";
  const t = TREE_TRANSLATIONS[locale].header;
  const landingCta = LANDING_TRANSLATIONS[locale].headerCta;

  return (
    <header className="safe-top-bar sticky top-0 z-30 border-b border-slate-800/80 bg-[#060913]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-emerald-400 sm:gap-3"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.2)] sm:h-10 sm:w-10">
            <Trees className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-bold tracking-wider text-white sm:text-lg">
                ROOTS TREE
              </span>
              <span className="hidden rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300 sm:inline-block">
                {t.badge}
              </span>
            </div>
            <p className="hidden truncate text-xs text-slate-400 sm:block">
              {t.subtitle}
            </p>
          </div>
        </Link>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {!isLanding ? (
            <div className="hidden items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300 md:flex">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.promisePill}</span>
            </div>
          ) : (
            <Link
              href="/tree"
              className="hidden items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 shadow-sm shadow-emerald-500/20 transition hover:brightness-110 sm:inline-flex"
            >
              <span>{landingCta}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}

          <div
            className="flex items-center rounded-lg border border-slate-800 bg-slate-900/90 p-0.5"
            role="group"
            aria-label="Language"
          >
            {(
              [
                { code: "en", label: "EN" },
                { code: "ru", label: "RU" },
                { code: "uk", label: "UA" },
              ] as const
            ).map((item) => {
              const active = locale === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => onLocaleChange(item.code)}
                  className={`min-w-[36px] rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors sm:px-2.5 sm:py-1 ${
                    active
                      ? "bg-emerald-500 text-slate-950"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}
