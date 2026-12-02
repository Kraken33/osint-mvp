import type { Metadata } from "next";
import { LegalPageView } from "@/components/LegalPageView";

export const metadata: Metadata = {
  title: "Terms of Service — Roots Radar",
  description:
    "Terms of Service and public offer governing the Roots Radar historical archive OSINT research platform.",
};

export default function TermsPage() {
  return <LegalPageView docKey="terms" />;
}
