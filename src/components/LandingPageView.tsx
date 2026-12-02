"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { AppOnboardingFlow } from "@/components/AppOnboardingFlow";
import { Header } from "@/components/Header";
import { useLocale } from "@/components/LocaleProvider";
import { SiteFooter } from "@/components/SiteFooter";
import { trackEvent } from "@/lib/analytics/track";
import { LANDING_TRANSLATIONS } from "@/lib/i18n/landingTranslations";
import {
  clearPendingCheckout,
  readLastReportId,
  readPendingCheckout,
} from "@/lib/payments/startCheckout";

export function LandingPageView() {
  const router = useRouter();
  const { locale } = useLocale();
  const t = LANDING_TRANSLATIONS[locale];

  const [savedReportId, setSavedReportId] = useState<string | null>(null);
  const [paidRecoveryId, setPaidRecoveryId] = useState<string | null>(null);

  useEffect(() => {
    trackEvent("landing_viewed", { locale, mode: "app_onboarding" });
  }, [locale]);

  // Recover paid Apple Pay / SBP orders if browser Back landed on `/` instead of `/report/[scanId]`
  useEffect(() => {
    let checking = false;

    const checkRecovery = async () => {
      const lastId = readLastReportId();
      if (lastId) setSavedReportId(lastId);

      const pending = readPendingCheckout();
      if (!pending || checking) return;
      checking = true;
      try {
        const res = await fetch("/api/checkout/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            scanId: pending.scanId,
            contractId: pending.contractId,
            expectedTier: pending.targetTier,
          }),
        });
        if (!res.ok) return;
        const data = (await res.json()) as { paid?: boolean };
        if (data.paid) {
          clearPendingCheckout(pending.scanId);
          setPaidRecoveryId(pending.scanId);
          setSavedReportId(pending.scanId);
          if (Date.now() - pending.createdAt < 30 * 60 * 1000) {
            router.push(`/report/${encodeURIComponent(pending.scanId)}`);
          }
        }
      } catch {
        // Ignore transient network errors
      } finally {
        checking = false;
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void checkRecovery();
      }
    };

    void checkRecovery();
    window.addEventListener("pageshow", checkRecovery);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pageshow", checkRecovery);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [router]);

  return (
    <div className="flex min-h-dvh flex-col">
      <Header locale={locale} />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-3 py-6 sm:space-y-8 sm:px-6 sm:py-10">
        {(paidRecoveryId || savedReportId) && (
          <div
            className={`mx-auto flex max-w-4xl flex-col items-start justify-between gap-3 rounded-2xl border px-4 py-3 sm:flex-row sm:items-center sm:px-5 ${
              paidRecoveryId
                ? "border-[#2A6F4E]/40 bg-[#EEF7F2] text-[#1E4F38]"
                : "border-[#B8873B]/35 bg-[#FDF8EE] text-[#172B4D]"
            }`}
          >
            <div className="flex items-center gap-2.5 text-xs font-semibold sm:text-sm">
              <CheckCircle2
                className={`h-4 w-4 shrink-0 ${
                  paidRecoveryId ? "text-[#2A6F4E]" : "text-[#B8873B]"
                }`}
                aria-hidden="true"
              />
              <span>
                {paidRecoveryId
                  ? locale === "ru"
                    ? "Оплата подтверждена! Ваш расширенный отчёт уже запущен и готов к просмотру."
                    : locale === "uk"
                      ? "Оплату підтверджено! Ваш розширений звіт вже запущено і готовий до перегляду."
                      : "Payment confirmed! Your unlocked deep research report is ready."
                  : locale === "ru"
                    ? "У вас есть сохранённый отчёт Roots Radar — можно вернуться к нему в один клик."
                    : locale === "uk"
                      ? "У вас є збережений звіт Roots Radar — можна повернутися до нього в один клік."
                      : "You have a saved Roots Radar report ready to resume."}
              </span>
            </div>
            <Link
              href={`/report/${encodeURIComponent(paidRecoveryId ?? savedReportId!)}`}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#172B4D] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1E3A68]"
            >
              <span>
                {locale === "ru"
                  ? "Открыть мой отчёт"
                  : locale === "uk"
                    ? "Відкрити мій звіт"
                    : "Open my report"}
              </span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        )}

        <AppOnboardingFlow locale={locale} />
      </main>

      <SiteFooter locale={locale} disclaimer={t.disclaimer} />
    </div>
  );
}
