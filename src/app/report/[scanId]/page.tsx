"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Loader2, SearchX } from "lucide-react";
import { Header } from "@/components/Header";
import { useLocale } from "@/components/LocaleProvider";
import { RootsResultsView } from "@/components/RootsResultsView";
import { UnlockDialog } from "@/components/UnlockDialog";
import { trackEvent } from "@/lib/analytics/track";
import { TREE_TRANSLATIONS } from "@/lib/i18n/treeTranslations";
import type {
  DeepArchiveAddon,
  DeepResearchJobState,
  FullDossierAddon,
  PaidReportTier,
  ReportTier,
  TreeResearchStatusResponse,
  TreeScanApiResponse,
  TreeScanFullReport,
  TreeUnlockApiResponse,
  UserResearchContextInput,
} from "@/lib/tree/treeTypes";

const IDLE_JOB: DeepResearchJobState = {
  status: "idle",
  targetTier: null,
  progress: 0,
  stageLabel: "",
};

function SavedReportContent() {
  const router = useRouter();
  const params = useParams<{ scanId: string }>();
  const scanId = typeof params?.scanId === "string" ? params.scanId : "";
  const { locale, setLocale } = useLocale();
  const t = TREE_TRANSLATIONS[locale];

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [scanData, setScanData] = useState<TreeScanApiResponse | null>(null);
  const [tier, setTier] = useState<ReportTier>("locked");
  const [fullReport, setFullReport] = useState<TreeScanFullReport | null>(null);
  const [deepJob, setDeepJob] = useState<DeepResearchJobState>(IDLE_JOB);
  const [deepArchiveAddon, setDeepArchiveAddon] =
    useState<DeepArchiveAddon | null>(null);
  const [fullDossierAddon, setFullDossierAddon] =
    useState<FullDossierAddon | null>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [showUnlockDialog, setShowUnlockDialog] = useState(false);
  const [preferredTier, setPreferredTier] =
    useState<PaidReportTier>("deep_archive");
  const [isUnlocking, setIsUnlocking] = useState(false);

  useEffect(() => {
    if (!scanId) return;
    let cancelled = false;

    const load = async () => {
      try {
        const res = await fetch(
          `/api/tree-scan/${encodeURIComponent(scanId)}`,
          { cache: "no-store" }
        );
        if (!res.ok) {
          if (!cancelled) {
            setNotFound(true);
            setLoading(false);
          }
          return;
        }
        const data = (await res.json()) as TreeScanApiResponse;
        if (cancelled) return;
        setScanData(data);
        setTier(data.tier);
        setUnlocked(data.unlocked);
        setFullReport(data.fullReport ?? null);
        setDeepJob(data.deepJob ?? IDLE_JOB);
        setDeepArchiveAddon(data.deepArchiveAddon ?? null);
        setFullDossierAddon(data.fullDossierAddon ?? null);
        setLoading(false);
        trackEvent("saved_report_viewed", {
          scanId: data.scanId,
          tier: data.tier,
        });
      } catch {
        if (!cancelled) {
          setNotFound(true);
          setLoading(false);
        }
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [scanId]);

  const shouldPoll =
    Boolean(scanId) &&
    (deepJob.status === "queued" || deepJob.status === "running");

  useEffect(() => {
    if (!shouldPoll) return;
    let cancelled = false;

    const intervalId = window.setInterval(async () => {
      try {
        const res = await fetch(
          `/api/tree-research-status?scanId=${encodeURIComponent(scanId)}`,
          { cache: "no-store" }
        );
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as TreeResearchStatusResponse;
        if (cancelled) return;
        setTier(data.tier);
        setDeepJob(data.deepJob);
        if (data.deepArchiveAddon) setDeepArchiveAddon(data.deepArchiveAddon);
        if (data.fullDossierAddon) setFullDossierAddon(data.fullDossierAddon);
      } catch {
        // Keep polling on transient error
      }
    }, 2500);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [shouldPoll, scanId]);

  const handleOpenUnlock = (pref?: PaidReportTier) => {
    if (pref) {
      setPreferredTier(pref);
    } else if (tier === "locked" || tier === "basic") {
      setPreferredTier("deep_archive");
    } else {
      setPreferredTier("full_dossier");
    }
    setShowUnlockDialog(true);
  };

  const handleConfirmUnlock = async (
    targetTier: PaidReportTier,
    email?: string,
    userContext?: UserResearchContextInput
  ) => {
    if (!scanId) return;
    setIsUnlocking(true);
    try {
      const res = await fetch("/api/tree-unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scanId,
          targetTier,
          email,
          userNotes: userContext?.notes,
          attachments: userContext?.attachments,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as TreeUnlockApiResponse;
      setTier(data.tier);
      setFullReport(data.fullReport);
      setDeepJob(data.deepJob);
      if (data.deepArchiveAddon) setDeepArchiveAddon(data.deepArchiveAddon);
      if (data.fullDossierAddon) setFullDossierAddon(data.fullDossierAddon);
      setUnlocked(true);
      setShowUnlockDialog(false);
    } catch (err) {
      console.error("Failed to unlock saved report:", err);
      setShowUnlockDialog(false);
    } finally {
      setIsUnlocking(false);
    }
  };

  const handleRetryDeepResearch = async () => {
    if (tier === "locked" || tier === "basic") return;
    await handleConfirmUnlock(tier);
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <Header locale={locale} onLocaleChange={setLocale} />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-3 py-5 sm:space-y-8 sm:px-6 sm:py-10">
        {loading && (
          <div className="mx-auto flex max-w-md flex-col items-center justify-center rounded-2xl border border-stone-200 bg-white p-10 text-center shadow-sm">
            <Loader2
              className="h-7 w-7 animate-spin text-[#172B4D]"
              aria-hidden="true"
            />
            <p className="mt-3 text-sm font-semibold text-[#172B4D]">
              {locale === "ru"
                ? "Загружаем сохранённый отчёт..."
                : locale === "uk"
                  ? "Завантажуємо збережений звіт..."
                  : "Loading saved roots report..."}
            </p>
          </div>
        )}

        {!loading && notFound && (
          <div className="mx-auto max-w-lg rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm">
            <SearchX
              className="mx-auto h-9 w-9 text-slate-400"
              aria-hidden="true"
            />
            <h1 className="mt-3 text-lg font-bold text-[#172B4D]">
              {locale === "ru"
                ? "Отчёт не найден"
                : locale === "uk"
                  ? "Звіт не знайдено"
                  : "Report not found"}
            </h1>
            <p className="mt-1.5 text-xs text-slate-600 sm:text-sm">
              {locale === "ru"
                ? "Проверьте ссылку или запустите новый бесплатный поиск по вашему дереву."
                : locale === "uk"
                  ? "Перевірте посилання або запустіть новий безкоштовний пошук."
                  : "Check the link or run a fresh live search for your family tree."}
            </p>
            <Link
              href="/tree"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#172B4D] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#1E3A68] sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>
                {locale === "ru"
                  ? "Перейти к дереву корней"
                  : locale === "uk"
                    ? "Перейти до дерева коріння"
                    : "Go to Roots Tree"}
              </span>
            </Link>
          </div>
        )}

        {!loading && !notFound && scanData && (
          <RootsResultsView
            locale={locale}
            scanId={scanData.scanId}
            tier={tier}
            teaser={scanData.teaser}
            fullReport={fullReport}
            deepJob={deepJob}
            deepArchiveAddon={deepArchiveAddon}
            fullDossierAddon={fullDossierAddon}
            unlocked={unlocked}
            onOpenUnlock={handleOpenUnlock}
            onRetryDeepResearch={handleRetryDeepResearch}
            onEditTree={() => router.push("/tree")}
            onResetTree={() => router.push("/tree")}
          />
        )}
      </main>

      <footer className="border-t border-stone-200 bg-[#F8F7F4] py-5 text-center text-xs text-slate-500 print:hidden">
        <div className="mx-auto max-w-4xl px-4">{t.disclaimer}</div>
      </footer>

      {scanData && (
        <UnlockDialog
          key={`${tier}-${preferredTier}-${showUnlockDialog ? "open" : "closed"}`}
          open={showUnlockDialog}
          locale={locale}
          isUnlocking={isUnlocking}
          currentTier={tier}
          initialSelectedTier={preferredTier}
          matchedCountries={scanData.teaser.matchedCountries}
          onClose={() => setShowUnlockDialog(false)}
          onConfirmUnlock={handleConfirmUnlock}
        />
      )}
    </div>
  );
}

export default function SavedReportPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-[#F8F7F4]">
          <Loader2
            className="h-7 w-7 animate-spin text-[#172B4D]"
            aria-hidden="true"
          />
        </div>
      }
    >
      <SavedReportContent />
    </Suspense>
  );
}
