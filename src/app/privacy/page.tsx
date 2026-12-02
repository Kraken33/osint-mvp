import type { Metadata } from "next";
import { LegalPageView } from "@/components/LegalPageView";

export const metadata: Metadata = {
  title: "Privacy Policy — Roots Radar",
  description:
    "GDPR Privacy Policy describing how Roots Radar handles family tree inputs, uploaded historical certificates, and report links.",
};

export default function PrivacyPage() {
  return <LegalPageView docKey="privacy" />;
}
