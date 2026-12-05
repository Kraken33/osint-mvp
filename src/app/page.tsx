import type { Metadata } from "next";
import { HubLandingView } from "@/components/HubLandingView";
import { SITE_URL } from "@/lib/routes";

export const metadata: Metadata = {
  title:
    "Roots Radar — Гражданство ЕС по корням и Генеалогическое дерево онлайн",
  description:
    "Два инструмента для работы с семейными корнями: проверка права на паспорт ЕС и ВНЖ (Германия, Польша, Румыния, Израиль, Литва, Латвия, Венгрия) и конструктор генеалогического дерева с архивами и GEDCOM.",
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    siteName: "Roots Radar",
    locale: "ru_RU",
    url: SITE_URL,
    title: "Roots Radar — ВНЖ и гражданство по корням · Генеалогическое дерево",
    description:
      "Проверьте право на гражданство ЕС по корням без построения дерева или соберите родословную до 4 поколений с поиском в открытых архивах.",
    type: "website",
  },
};

const HUB_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: "Roots Radar",
      url: SITE_URL,
    },
    {
      "@type": "ItemList",
      name: "Продукты Roots Radar",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Гражданство ЕС и ВНЖ по корням",
          url: `${SITE_URL}/citizenship`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Генеалогическое дерево и поиск предков",
          url: `${SITE_URL}/genealogy`,
        },
      ],
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(HUB_JSON_LD) }}
      />
      <HubLandingView />
    </>
  );
}
