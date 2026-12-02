"use client";

import Link from "next/link";
import { LEGAL_CONFIG } from "@/lib/legal/legalConfig";
import { FOOTER_LABELS } from "@/lib/legal/legalContent";
import type { Locale } from "@/lib/types";

interface SiteFooterProps {
  locale: Locale;
  disclaimer?: string;
  extraBottomPadding?: boolean;
}

export function SiteFooter({
  locale,
  disclaimer,
  extraBottomPadding = false,
}: SiteFooterProps) {
  const labels = FOOTER_LABELS[locale];

  return (
    <footer
      className={`border-t border-stone-200 bg-[#F8F7F4] pt-6 text-center text-xs text-slate-500 print:hidden ${
        extraBottomPadding ? "pb-24 md:pb-7" : "pb-7"
      }`}
    >
      <div className="mx-auto max-w-5xl space-y-3 px-4">
        {disclaimer && (
          <p className="mx-auto max-w-3xl leading-relaxed text-slate-500">
            {disclaimer}
          </p>
        )}

        <nav
          aria-label="Legal and pricing"
          className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-medium text-slate-600"
        >
          <Link
            href="/pricing"
            className="transition-colors hover:text-[#172B4D] hover:underline"
          >
            {labels.pricing}
          </Link>
          <Link
            href="/terms"
            className="transition-colors hover:text-[#172B4D] hover:underline"
          >
            {labels.terms}
          </Link>
          <Link
            href="/privacy"
            className="transition-colors hover:text-[#172B4D] hover:underline"
          >
            {labels.privacy}
          </Link>
          <Link
            href="/refund"
            className="transition-colors hover:text-[#172B4D] hover:underline"
          >
            {labels.refund}
          </Link>
          <Link
            href="/impressum"
            className="transition-colors hover:text-[#172B4D] hover:underline"
          >
            {labels.impressum}
          </Link>
          <a
            href={`mailto:${LEGAL_CONFIG.supportEmail}`}
            className="transition-colors hover:text-[#172B4D] hover:underline"
          >
            {labels.contact}: {LEGAL_CONFIG.supportEmail}
          </a>
        </nav>

        <p className="text-[11px] text-slate-400">{labels.rights}</p>
      </div>
    </footer>
  );
}
