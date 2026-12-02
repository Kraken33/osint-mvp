"use client";

import Link from "next/link";
import { ArrowLeft, FileText, Mail } from "lucide-react";
import { Header } from "@/components/Header";
import { useLocale } from "@/components/LocaleProvider";
import { SiteFooter } from "@/components/SiteFooter";
import { LEGAL_CONFIG } from "@/lib/legal/legalConfig";
import {
  FOOTER_LABELS,
  getLegalDocument,
  type LegalDocKey,
} from "@/lib/legal/legalContent";

interface LegalPageViewProps {
  docKey: LegalDocKey;
}

const DOC_TABS: Array<{ key: LegalDocKey; href: string }> = [
  { key: "terms", href: "/terms" },
  { key: "privacy", href: "/privacy" },
  { key: "refund", href: "/refund" },
  { key: "impressum", href: "/impressum" },
];

export function LegalPageView({ docKey }: LegalPageViewProps) {
  const { locale } = useLocale();
  const doc = getLegalDocument(docKey, locale);
  const labels = FOOTER_LABELS[locale];

  return (
    <div className="flex min-h-dvh flex-col">
      <Header locale={locale} />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition-colors hover:text-[#172B4D]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{labels.backHome}</span>
        </Link>

        <div className="mt-4 flex flex-wrap gap-2">
          {DOC_TABS.map((tab) => {
            const active = tab.key === docKey;
            return (
              <Link
                key={tab.key}
                href={tab.href}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "border-[#172B4D] bg-[#172B4D] text-white"
                    : "border-stone-200 bg-white text-slate-600 hover:border-stone-300 hover:text-[#172B4D]"
                }`}
              >
                {labels[tab.key]}
              </Link>
            );
          })}
          <Link
            href="/pricing"
            className="rounded-full border border-stone-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-stone-300 hover:text-[#172B4D]"
          >
            {labels.pricing}
          </Link>
        </div>

        <article className="mt-6 rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs sm:p-8">
          <div className="border-b border-stone-200 pb-5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#B8873B]/35 bg-[#FDF8EE] px-2.5 py-0.5 text-[11px] font-semibold text-[#8A6120]">
              <FileText className="h-3 w-3 text-[#B8873B]" aria-hidden="true" />
              <span>{LEGAL_CONFIG.brandName}</span>
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#172B4D] sm:text-3xl">
              {doc.title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {doc.subtitle}
            </p>
            <p className="mt-2 font-mono text-xs text-slate-400">
              {doc.updatedLabel}
            </p>
          </div>

          <div className="mt-6 space-y-6">
            {doc.sections.map((section) => (
              <section key={section.heading} className="space-y-2.5">
                <h2 className="text-base font-bold text-[#172B4D] sm:text-lg">
                  {section.heading}
                </h2>
                {section.paragraphs.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="text-sm leading-relaxed text-slate-700"
                  >
                    {paragraph}
                  </p>
                ))}
                {section.bullets && section.bullets.length > 0 && (
                  <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700">
                    {section.bullets.map((bullet, idx) => (
                      <li key={idx}>{bullet}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-[#F8F7F4] p-4 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <Mail
                className="h-4 w-4 shrink-0 text-[#B8873B]"
                aria-hidden="true"
              />
              <span>
                {labels.contact}:{" "}
                <a
                  href={`mailto:${LEGAL_CONFIG.supportEmail}`}
                  className="font-semibold text-[#172B4D] underline"
                >
                  {LEGAL_CONFIG.supportEmail}
                </a>
              </span>
            </div>
            <span className="font-mono text-[11px] text-slate-400">
              {LEGAL_CONFIG.siteUrl}
            </span>
          </div>
        </article>
      </main>

      <SiteFooter locale={locale} />
    </div>
  );
}
