import type { ReactNode } from "react";
import type { Metadata } from "next";
import { ProductShell } from "@/components/ProductShell";
import { SITE_URL } from "@/lib/routes";

export const metadata: Metadata = {
  title: {
    default:
      "Генеалогическое дерево онлайн и поиск предков в архивах | Roots Radar",
    template: "%s | Roots Radar — Генеалогия",
  },
  description:
    "Соберите семейное дерево до 4 поколений, узнайте происхождение фамилий и историю родных городов, найдите записи в открытых архивах и скачайте дерево в GEDCOM.",
  alternates: {
    canonical: `${SITE_URL}/genealogy`,
  },
};

export default function GenealogyLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <ProductShell product="genealogy">{children}</ProductShell>;
}
