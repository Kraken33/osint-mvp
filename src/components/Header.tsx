"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { TREE_TRANSLATIONS } from "@/lib/i18n/treeTranslations";
import type { Locale } from "@/lib/types";

interface HeaderProps {
  locale: Locale;
}

export function Header({ locale }: HeaderProps) {
  const pathname = usePathname();
  const isLanding = pathname === "/";
  const isPricing = pathname === "/pricing";
  const t = TREE_TRANSLATIONS[locale].header;
  const pricingLabel =
    locale === "ru" ? "Тарифы" : locale === "uk" ? "Тарифи" : "Pricing";

  return (
    <header className="safe-top-bar sticky top-0 z-30 border-b border-stone-200/90 bg-[#F8F7F4]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-[#172B4D] sm:gap-3"
        >
          <Image
            src="/logo.png"
            alt="Roots Radar"
            width={40}
            height={40}
            priority
            className="h-9 w-9 shrink-0 rounded-xl shadow-sm sm:h-10 sm:w-10"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-bold tracking-wider text-[#172B4D] sm:text-lg">
                ROOTS RADAR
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
          {!isPricing && (
            <Link
              href="/pricing"
              className="rounded-lg px-2 py-1 text-xs font-semibold text-slate-600 transition hover:bg-stone-200/60 hover:text-[#172B4D]"
            >
              {pricingLabel}
            </Link>
          )}

          {!isLanding ? (
            <div className="hidden items-center gap-1.5 rounded-full border border-[#B8873B]/35 bg-[#FDF8EE] px-3 py-1 text-xs font-medium text-[#8A6120] md:flex">
              <ShieldCheck className="h-3.5 w-3.5 text-[#B8873B]" aria-hidden="true" />
              <span>{t.promisePill}</span>
            </div>
          ) : (
            <div className="hidden items-center gap-1.5 rounded-full border border-[#B8873B]/35 bg-[#FDF8EE] px-2.5 py-1 text-[11px] font-medium text-[#8A6120] sm:inline-flex sm:px-3 sm:text-xs">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#B8873B]" aria-hidden="true" />
              <span>
                {locale === "ru"
                  ? "Бесплатный старт"
                  : locale === "uk"
                    ? "Безкоштовний старт"
                    : "Free Start"}
              </span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
