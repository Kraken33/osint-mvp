import type { Metadata } from "next";
import { LegalPageView } from "@/components/LegalPageView";

export const metadata: Metadata = {
  title: "Legal Notice (Impressum) — Roots Radar",
  description:
    "Mandatory Legal Notice (Impressum) pursuant to § 5 DDG for Roots Radar.",
};

export default function ImpressumPage() {
  return <LegalPageView docKey="impressum" />;
}
