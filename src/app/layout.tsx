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
    "Roots Radar — Проверьте право на паспорт ЕС и ВНЖ по корням за 60 секунд",
  description:
    "Бесплатная проверка семейных корней по историческим границам 1918–1945 гг. и открытым архивам: Польша, Германия, Румыния, Латвия, Литва и Израиль. Без справок и подписок.",
  openGraph: {
    siteName: "Roots Radar",
    locale: "ru_RU",
    title:
      "Roots Radar — Проверьте право на паспорт ЕС и ВНЖ по корням за 60 секунд",
    description:
      "Введите фамилию или город предка до 1945 года и за минуту получите карту исторических границ, архивные записи и подходящие программы гражданства ЕС.",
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
      lang="ru"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-dvh flex flex-col bg-[#F8F7F4] text-[#172B4D] archival-bg">
        <AnalyticsProvider />
        {children}
      </body>
    </html>
  );
}
