import { Suspense } from "react";
import type { Metadata } from "next";
import { Loader2 } from "lucide-react";
import { PricingPageView } from "@/components/PricingPageView";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://rootsradar.cc";

export const metadata: Metadata = {
  title: "Тарифы — Roots Radar | Разовая оплата без подписок",
  description:
    "Прозрачные разовые тарифы Roots Radar: Бесплатный живой отчёт (€0), Архивный поиск + Письма (€5) и Полное досье на гражданство (€15). Без подписок и автопродлений.",
  openGraph: {
    siteName: "Roots Radar",
    locale: "ru_RU",
    title: "Тарифы Roots Radar — от €0 до Полного досье на гражданство (€15)",
    description:
      "Бесплатная проверка корней и границ 1918–1945 гг., разовые пакеты €5 и €15 с архивными фондами, письмами и правовым аудитом 2026 года.",
    type: "website",
  },
};

const PRICING_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: "Roots Radar",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Web",
      url: SITE_URL,
      description:
        "Interactive OSINT archival & historical border research tool checking citizenship-by-descent leads across Poland, Germany, Romania, Latvia, Lithuania, and Israel.",
      offers: [
        {
          "@type": "Offer",
          name: "Free Live Report (Бесплатный живой отчёт)",
          price: "0",
          priceCurrency: "EUR",
          availability: "https://schema.org/InStock",
          url: `${SITE_URL}/citizenship/check`,
          description:
            "Up to 2 free live scans per day: 1918–1945 border map, surname archival spellings, open-archive leads with source URLs, permanent report link, and GEDCOM export.",
        },
        {
          "@type": "Offer",
          name: "Deep Archive + Letters (Архивный поиск + Письма)",
          price: "5",
          priceCurrency: "EUR",
          availability: "https://schema.org/InStock",
          url: `${SITE_URL}/pricing`,
          description:
            "One-time payment (no subscription): 7 pre-filled gated archive databases, regional metric-book fond lookup, ready-to-send archive request letters (PL/DE/RO/RU), and AI OCR for up to 2 old certificates.",
        },
        {
          "@type": "Offer",
          name: "Full Citizenship Dossier (Полное досье на гражданство)",
          price: "15",
          priceCurrency: "EUR",
          availability: "https://schema.org/InStock",
          url: `${SITE_URL}/pricing`,
          description:
            "One-time payment (or +€10 upgrade from €5): everything in Deep Archive + expanded multi-stage search, 2026 legal eligibility & blocker audit, step-by-step filing roadmap, printable PDF dossier, and OCR audit for up to 5 certificates.",
        },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Is Roots Radar a subscription or a one-time payment?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Every paid package on Roots Radar (€5 Deep Archive + Letters, €15 Full Citizenship Dossier, or +€10 upgrade) is a single one-time payment with no subscriptions or recurring charges.",
          },
        },
        {
          "@type": "Question",
          name: "What is the difference between the €5 and €15 packages?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "The €5 Deep Archive + Letters package locates regional archive fonds and surviving metric books, unlocks 7 gated databases, drafts inquiry letters (PL/DE/RO/RU), and decodes up to 2 old certificates. The €15 Full Citizenship Dossier adds multi-stage cross-checked search, a 2026 legal eligibility and blocker audit, a step-by-step consular roadmap, printable PDF export, and audit for up to 5 certificates.",
          },
        },
        {
          "@type": "Question",
          name: "What is your refund policy?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "We offer a 14-day quality and technical refund guarantee: if your paid report lacks concrete archival fonds and personalized letters for your entered data or fails technically, email support@rootsradar.cc within 14 days for a full 100% refund.",
          },
        },
      ],
    },
  ],
};

export default function PricingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(PRICING_JSON_LD) }}
      />
      <Suspense
        fallback={
          <div className="flex min-h-dvh items-center justify-center bg-[#F8F7F4]">
            <Loader2
              className="h-7 w-7 animate-spin text-[#172B4D]"
              aria-hidden="true"
            />
          </div>
        }
      >
        <PricingPageView />
      </Suspense>
    </>
  );
}
