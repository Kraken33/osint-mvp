import type { Metadata } from "next";
import { PricingPageView } from "@/components/PricingPageView";

export const metadata: Metadata = {
  title: "Pricing — Roots Radar",
  description:
    "Transparent one-time pricing for Roots Radar: Free Live Scan (€0), Deep Archive (€10), and Full Citizenship Dossier (€20). No subscriptions.",
};

export default function PricingPage() {
  return <PricingPageView />;
}
