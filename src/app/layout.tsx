import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AnalyticsProvider } from "@/components/AnalyticsProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "cyrillic"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin", "cyrillic"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F8F7F4",
};

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://rootsradar.cc"
  ),
  title:
    "Roots Radar — Check If Your Family Roots Qualify for an EU Passport or Residency",
  description:
    "Enter the family names you remember in a simple family tree and check citizenship or residence permit leads across Poland, Latvia, Germany, Lithuania, Romania, and Israel.",
  openGraph: {
    siteName: "Roots Radar",
    title:
      "Roots Radar — Check If Your Family Roots Qualify for an EU Passport or Residency",
    description:
      "Scan historical borders and public archives in 60 seconds to discover EU or Israeli citizenship-by-descent leads.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-dvh flex flex-col bg-[#F8F7F4] text-[#172B4D] archival-bg">
        <AnalyticsProvider />
        {children}
      </body>
    </html>
  );
}
