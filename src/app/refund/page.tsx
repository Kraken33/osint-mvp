import type { Metadata } from "next";
import { LegalPageView } from "@/components/LegalPageView";

export const metadata: Metadata = {
  title: "Refund Policy — Roots Radar",
  description:
    "14-day Refund & Cancellation Policy for Roots Radar one-time digital archival research reports.",
};

export default function RefundPage() {
  return <LegalPageView docKey="refund" />;
}
