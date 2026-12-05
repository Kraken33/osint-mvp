"use client";

import type { ReactNode } from "react";
import { Header } from "@/components/Header";
import { useLocale } from "@/components/LocaleProvider";
import { SiteFooter } from "@/components/SiteFooter";
import { TREE_TRANSLATIONS } from "@/lib/i18n/treeTranslations";
import type { ProductArea } from "@/lib/routes";

interface ProductShellProps {
  product: Exclude<ProductArea, "hub">;
  children: ReactNode;
}

export function ProductShell({ product, children }: ProductShellProps) {
  const { locale } = useLocale();
  const t = TREE_TRANSLATIONS[locale];

  return (
    <div className="flex min-h-dvh flex-col">
      <Header locale={locale} product={product} />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-3 py-6 sm:space-y-8 sm:px-6 sm:py-10">
        {children}
      </main>
      <SiteFooter locale={locale} disclaimer={t.disclaimer} />
    </div>
  );
}
