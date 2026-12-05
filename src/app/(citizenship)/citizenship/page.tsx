import type { Metadata } from "next";
import { CitizenshipLandingView } from "@/components/CitizenshipLandingView";
import { SITE_URL } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Гражданство ЕС и ВНЖ по корням — проверка предков за 60 секунд",
  description:
    "Узнайте бесплатно, дают ли корни одного или нескольких предков право на паспорт ЕС, ВНЖ или репатриацию: Германия (BVFG, § 5 StAG), Польша (II RP, Карта Поляка), Румыния (ст. 11), Израиль, Литва, Латвия и Венгрия.",
  alternates: {
    canonical: `${SITE_URL}/citizenship`,
  },
  openGraph: {
    siteName: "Roots Radar",
    locale: "ru_RU",
    url: `${SITE_URL}/citizenship`,
    title: "Гражданство ЕС и ВНЖ по корням — проверка за 60 секунд | Roots Radar",
    description:
      "Проверьте одного или нескольких предков без построения дерева: карта границ 1918–1945 гг., открытые архивы и программы 7 стран.",
    type: "website",
  },
};

const CITIZENSHIP_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: "Roots Radar — Гражданство и ВНЖ по корням",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Web",
      url: `${SITE_URL}/citizenship`,
      description:
        "Онлайн-проверка права на гражданство ЕС, ВНЖ и репатриацию по одному или нескольким предкам: исторические границы 1918–1945 гг., открытые архивы и программы Германии, Польши, Румынии, Израиля, Литвы, Латвии и Венгрии.",
      offers: [
        {
          "@type": "Offer",
          name: "Бесплатная проверка корней",
          price: "0",
          priceCurrency: "EUR",
          availability: "https://schema.org/InStock",
          url: `${SITE_URL}/citizenship/check`,
        },
        {
          "@type": "Offer",
          name: "Архивный поиск + Письма",
          price: "5",
          priceCurrency: "EUR",
          availability: "https://schema.org/InStock",
          url: `${SITE_URL}/pricing?product=citizenship`,
        },
        {
          "@type": "Offer",
          name: "Полное правовое досье 2026",
          price: "15",
          priceCurrency: "EUR",
          availability: "https://schema.org/InStock",
          url: `${SITE_URL}/pricing?product=citizenship`,
        },
      ],
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Roots Radar",
          item: SITE_URL,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Гражданство и ВНЖ по корням",
          item: `${SITE_URL}/citizenship`,
        },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Нужно ли строить семейное дерево для проверки права на гражданство или ВНЖ?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Нет. Достаточно ввести данные одного или нескольких предков (фамилию, город рождения или примерный год) — дерево строить не нужно.",
          },
        },
        {
          "@type": "Question",
          name: "Какие страны проверяет Roots Radar?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Германию (Spätaussiedler BVFG, § 5 StAG, § 23 AufenthG, Art. 116 GG), Польшу (II RP и Карта Поляка), Румынию (ст. 11), Израиль (Закон о возвращении), Литву, Латвию и Венгрию.",
          },
        },
        {
          "@type": "Question",
          name: "Сколько стоит проверка корней?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Первичный живой поиск по границам 1918–1945 гг. и открытым архивам полностью бесплатен. Расширенные пакеты (€5 и €15) оплачиваются разово без подписок.",
          },
        },
      ],
    },
  ],
};

export default function CitizenshipLandingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(CITIZENSHIP_JSON_LD),
        }}
      />
      <CitizenshipLandingView />
    </>
  );
}
