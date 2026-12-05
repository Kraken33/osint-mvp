"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import {
  getProductHomeRoute,
  ROUTES,
  type ProductArea,
} from "@/lib/routes";
import { TREE_TRANSLATIONS } from "@/lib/i18n/treeTranslations";
import type { Locale } from "@/lib/types";

interface HeaderProps {
  locale: Locale;
  product?: ProductArea;
}

interface NavLinkItem {
  href: string;
  label: string;
  isActive: (pathname: string) => boolean;
}

export function Header({ locale, product = "hub" }: HeaderProps) {
  const pathname = usePathname() || "/";
  const t = TREE_TRANSLATIONS[locale].header;

  const brandHref = getProductHomeRoute(product);

  const brandSubtitle =
    product === "citizenship"
      ? locale === "ru"
        ? "Паспорт ЕС и ВНЖ по корням"
        : locale === "uk"
          ? "Паспорт ЄС і ПМП за корінням"
          : "EU Citizenship & Residency by Descent"
      : product === "genealogy"
        ? locale === "ru"
          ? "Генеалогическое дерево и архивы"
          : locale === "uk"
            ? "Родинне дерево та архіви"
            : "Family Tree & Archival Genealogy"
        : t.subtitle;

  const brandBadge =
    product === "citizenship"
      ? locale === "ru"
        ? "ВНЖ / ЕС"
        : locale === "uk"
          ? "ПМП / ЄС"
          : "CITIZENSHIP"
      : product === "genealogy"
        ? locale === "ru"
          ? "ГЕНЕАЛОГИЯ"
          : locale === "uk"
            ? "ГЕНЕАЛОГІЯ"
            : "GENEALOGY"
        : t.badge;

  const navItems: NavLinkItem[] =
    product === "citizenship"
      ? [
          {
            href: ROUTES.citizenship.landing,
            label:
              locale === "ru"
                ? "О программе"
                : locale === "uk"
                  ? "Про програму"
                  : "Overview",
            isActive: (p) => p === ROUTES.citizenship.landing,
          },
          {
            href: ROUTES.citizenship.check,
            label:
              locale === "ru"
                ? "Проверка"
                : locale === "uk"
                  ? "Перевірка"
                  : "Check",
            isActive: (p) => p.startsWith(ROUTES.citizenship.check),
          },
          {
            href: ROUTES.pricing("citizenship"),
            label:
              locale === "ru"
                ? "Тарифы"
                : locale === "uk"
                  ? "Тарифи"
                  : "Pricing",
            isActive: (p) => p === "/pricing",
          },
        ]
      : product === "genealogy"
        ? [
            {
              href: ROUTES.genealogy.landing,
              label:
                locale === "ru"
                  ? "О сервисе"
                  : locale === "uk"
                    ? "Про сервіс"
                    : "Overview",
              isActive: (p) => p === ROUTES.genealogy.landing,
            },
            {
              href: ROUTES.genealogy.tree,
              label:
                locale === "ru"
                  ? "Дерево"
                  : locale === "uk"
                    ? "Дерево"
                    : "Tree",
              isActive: (p) => p.startsWith(ROUTES.genealogy.tree),
            },
            {
              href: ROUTES.pricing("genealogy"),
              label:
                locale === "ru"
                  ? "Тарифы"
                  : locale === "uk"
                    ? "Тарифи"
                    : "Pricing",
              isActive: (p) => p === "/pricing",
            },
          ]
        : [
            {
              href: ROUTES.citizenship.landing,
              label:
                locale === "ru"
                  ? "ВНЖ и паспорт"
                  : locale === "uk"
                    ? "ПМП і паспорт"
                    : "Citizenship",
              isActive: (p) => p.startsWith(ROUTES.citizenship.landing),
            },
            {
              href: ROUTES.genealogy.landing,
              label:
                locale === "ru"
                  ? "Генеалогия"
                  : locale === "uk"
                    ? "Генеалогія"
                    : "Genealogy",
              isActive: (p) => p.startsWith(ROUTES.genealogy.landing),
            },
            {
              href: ROUTES.pricing(),
              label:
                locale === "ru"
                  ? "Тарифы"
                  : locale === "uk"
                    ? "Тарифи"
                    : "Pricing",
              isActive: (p) => p === "/pricing",
            },
          ];

  const navAriaLabel =
    locale === "ru"
      ? "Основная навигация"
      : locale === "uk"
        ? "Основна навігація"
        : "Primary navigation";

  return (
    <header className="safe-top-bar sticky top-0 z-30 border-b border-stone-200/90 bg-[#F8F7F4]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
        <Link
          href={brandHref}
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
                {brandBadge}
              </span>
            </div>
            <p className="hidden truncate text-xs text-slate-500 sm:block">
              {brandSubtitle}
            </p>
          </div>
        </Link>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <nav aria-label={navAriaLabel}>
            <ul className="flex items-center gap-1 sm:gap-1.5">
              {navItems.map((item) => {
                const active = item.isActive(pathname);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`inline-flex min-h-9 items-center rounded-lg px-2.5 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-[#172B4D] sm:px-3 ${
                        active
                          ? "border border-[#172B4D]/20 bg-[#172B4D] text-white shadow-2xs"
                          : "text-slate-600 hover:bg-stone-200/70 hover:text-[#172B4D]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="hidden items-center gap-1.5 rounded-full border border-[#B8873B]/35 bg-[#FDF8EE] px-3 py-1 text-xs font-medium text-[#8A6120] lg:flex">
            <ShieldCheck
              className="h-3.5 w-3.5 shrink-0 text-[#B8873B]"
              aria-hidden="true"
            />
            <span>{t.promisePill}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
