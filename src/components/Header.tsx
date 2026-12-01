"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ShieldCheck } from "lucide-react";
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
    <header className="safe-top-bar sticky top-0 z-30 border-b border-stone-200/90 bg-[#F8F7F4]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-[#172B4D] sm:gap-3"
        >
          <Image
            src="/logo.png"
            alt="Roots Tree"
            width={40}
            height={40}
            priority
            className="h-9 w-9 shrink-0 rounded-xl shadow-sm sm:h-10 sm:w-10"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-bold tracking-wider text-[#172B4D] sm:text-lg">
                ROOTS TREE
              </span>
              <span className="hidden rounded-full border border-[#B8873B]/35 bg-[#FDF8EE] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#8A6120] sm:inline-block">
                {t.badge}
              </span>
            </div>
            <p className="hidden truncate text-xs text-slate-500 sm:block">
              {t.subtitle}
            </p>
          </div>
        </Link>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {!isLanding ? (
            <div className="hidden items-center gap-1.5 rounded-full border border-[#B8873B]/35 bg-[#FDF8EE] px-3 py-1 text-xs font-medium text-[#8A6120] md:flex">
              <ShieldCheck className="h-3.5 w-3.5 text-[#B8873B]" aria-hidden="true" />
              <span>{t.promisePill}</span>
            </div>
          ) : (
            <Link
              href="/tree"
              className="hidden items-center gap-1.5 rounded-lg bg-[#172B4D] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#1E3A68] sm:inline-flex"
            >
              <span>{landingCta}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}

          <div
            className="flex items-center rounded-lg border border-stone-200 bg-white p-0.5 shadow-xs"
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
                      ? "bg-[#172B4D] text-white"
                      : "text-slate-600 hover:text-[#172B4D]"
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
