import type { Metadata } from "next";
import { GenealogyLandingView } from "@/components/GenealogyLandingView";
import { SITE_URL } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Генеалогическое дерево онлайн и поиск предков в архивах",
  description:
    "Бесплатный конструктор семейного дерева до 4 поколений с живым поиском по открытым архивам (OpenList, ГВАР 1914–1918, WikiTree, CompGen), историей фамилий, картой мест и экспортом в GEDCOM.",
  alternates: {
    canonical: `${SITE_URL}/genealogy`,
  },
  openGraph: {
    siteName: "Roots Radar",
    locale: "ru_RU",
    url: `${SITE_URL}/genealogy`,
    title: "Генеалогическое дерево онлайн и поиск предков | Roots Radar",
    description:
      "Соберите семейное дерево до 4 поколений, найдите упоминания предков в открытых архивах и скачайте файл GEDCOM бесплатно.",
    type: "website",
  },
};

const GENEALOGY_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: "Roots Radar — Генеалогическое дерево и архивы",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Web",
      url: `${SITE_URL}/genealogy`,
      description:
        "Интерактивный редактор генеалогического дерева до 4 поколений с поиском по открытым архивам (OpenList, ГВАР, WikiTree, CompGen), анализом фамилий, картой миграций и экспортом в GEDCOM.",
      offers: [
        {
          "@type": "Offer",
          name: "Бесплатное дерево, GEDCOM и первичный поиск",
          price: "0",
          priceCurrency: "EUR",
          availability: "https://schema.org/InStock",
          url: `${SITE_URL}/genealogy/tree`,
        },
        {
          "@type": "Offer",
          name: "Архивный поиск + Письма",
          price: "5",
          priceCurrency: "EUR",
          availability: "https://schema.org/InStock",
          url: `${SITE_URL}/pricing?product=genealogy`,
        },
        {
          "@type": "Offer",
          name: "Полное генеалогическое досье",
          price: "15",
          priceCurrency: "EUR",
          availability: "https://schema.org/InStock",
          url: `${SITE_URL}/pricing?product=genealogy`,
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
          name: "Генеалогическое дерево и архивы",
          item: `${SITE_URL}/genealogy`,
        },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Можно ли скачать построенное семейное дерево в формате GEDCOM?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Да, экспорт дерева в стандартный файл GEDCOM (.ged) доступен бесплатно — его можно импортировать в MyHeritage, Ancestry, FamilySearch и Gramps.",
          },
        },
        {
          "@type": "Question",
          name: "Какие открытые архивы проверяет сервис?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "OpenList, ГВАР (Первая мировая война 1914–1918), WikiTree и CompGen / GenWiki, а также исторические названия городов и варианты написания фамилий.",
          },
        },
      ],
    },
  ],
};

export default function GenealogyLandingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(GENEALOGY_JSON_LD),
        }}
      />
      <GenealogyLandingView />
    </>
  );
}
