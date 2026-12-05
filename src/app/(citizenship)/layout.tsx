import type { ReactNode } from "react";
import type { Metadata } from "next";
import { ProductShell } from "@/components/ProductShell";
import { SITE_URL } from "@/lib/routes";

export const metadata: Metadata = {
  title: {
    default:
      "Гражданство ЕС и ВНЖ по корням — проверка предков за 60 секунд | Roots Radar",
    template: "%s | Roots Radar — Гражданство по корням",
  },
  description:
    "Проверьте право на паспорт ЕС, ВНЖ или репатриацию по одному или нескольким предкам без построения дерева: Германия, Польша, Румыния, Израиль, Латвия, Литва и Венгрия.",
  alternates: {
    canonical: `${SITE_URL}/citizenship`,
  },
};

export default function CitizenshipLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <ProductShell product="citizenship">{children}</ProductShell>;
}
