"use client";

import { useId, useRef, useState } from "react";
import { toPng } from "html-to-image";
import { Download, EyeOff, Radar, X } from "lucide-react";
import { NativeDialog } from "@/components/NativeDialog";
import { COUNTRY_META, TRANSLATIONS } from "@/lib/i18n/translations";
import type { Locale, ScanApiResponse, ScanInput } from "@/lib/types";

interface ShareCardDialogProps {
  open: boolean;
  locale: Locale;
  scan: ScanApiResponse;
  lastInput: ScanInput | null;
  onClose: () => void;
}

export function ShareCardDialog({
  open,
  locale,
  scan,
  lastInput,
  onClose,
}: ShareCardDialogProps) {
  const titleId = useId();
  const cardRef = useRef<HTMLDivElement>(null);
  const [hideSurname, setHideSurname] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const t = TRANSLATIONS[locale];

  const handleDownload = async () => {
    if (!cardRef.current) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 2,
        cacheBust: true,
      });
      const link = document.createElement("a");
      link.download = `roots-radar-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    } catch (e) {
      console.error("Failed to export card:", e);
    } finally {
      setDownloading(false);
    }
  };

  const displaySurnames = hideSurname
    ? "••••••••"
    : lastInput?.surnames.join(" • ") || "Roots Scan";

  return (
    <NativeDialog
      open={open}
      onClose={onClose}
      ariaLabelledBy={titleId}
      maxWidthClass="max-w-md"
    >
      <div className="p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h1 id={titleId} className="text-base font-bold text-white">
            {t.shareModalTitle}
          </h1>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeLabel}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 9:16 Vertical Export Preview */}
        <div className="flex justify-center">
          <div
            ref={cardRef}
            className="relative flex aspect-[9/16] w-64 flex-col justify-between overflow-hidden rounded-2xl border border-emerald-500/40 bg-gradient-to-b from-[#07131e] via-[#060913] to-[#0b1925] p-5 text-white shadow-2xl"
          >
            <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-emerald-500/20 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-cyan-500/20 blur-2xl" />

            <div>
              <div className="flex items-center gap-2 text-emerald-400">
                <Radar className="h-4 w-4" />
                <span className="text-xs font-extrabold tracking-widest">
                  ROOTS RADAR OSINT
                </span>
              </div>
              <div className="mt-3 rounded-xl border border-slate-700/70 bg-slate-900/80 p-3">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">
                  Target Query
                </div>
                <div className="mt-0.5 text-sm font-bold text-white">
                  {displaySurnames}
                </div>
                {lastInput?.birthplace && (
                  <div className="mt-0.5 text-xs text-cyan-300">
                    📍 {lastInput.birthplace}
                    {lastInput.birthYear ? ` (${lastInput.birthYear})` : ""}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                Passport & Border Signals
              </div>
              <div className="flex flex-wrap gap-1.5">
                {scan.teaser.matchedCountries.slice(0, 5).map((c) => {
                  const meta = COUNTRY_META[c.country];
                  return (
                    <span
                      key={c.country}
                      className="rounded-full border border-slate-700 bg-slate-900/90 px-2.5 py-1 text-[11px] font-semibold"
                    >
                      {meta.flag} {meta.names[locale]}
                    </span>
                  );
                })}
              </div>

              {scan.teaser.borders[0] && (
                <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2 text-[11px] text-amber-200">
                  🗺️ {scan.teaser.borders[0].name[locale]}
                </div>
              )}
            </div>

            <div>
              <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-800 bg-slate-900/90 p-2.5 text-center">
                <div>
                  <div className="text-base font-bold text-emerald-400">
                    {scan.teaser.openListCount}
                  </div>
                  <div className="text-[9px] text-slate-400">OpenList Hits</div>
                </div>
                <div>
                  <div className="text-base font-bold text-cyan-400">
                    {scan.teaser.pathwayCount}
                  </div>
                  <div className="text-[9px] text-slate-400">Legal Tracks</div>
                </div>
              </div>
              <p className="mt-2.5 text-center text-[10px] text-slate-400">
                rootsradar.app • Free Scan
              </p>
            </div>
          </div>
        </div>

        <label className="mt-4 flex cursor-pointer items-center justify-center gap-2 text-xs text-slate-300">
          <input
            type="checkbox"
            checked={hideSurname}
            onChange={(e) => setHideSurname(e.target.checked)}
            className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-emerald-500"
          />
          <EyeOff className="h-3.5 w-3.5 text-slate-400" />
          <span>{t.shareHideSurname}</span>
        </label>

        <button
          type="button"
          autoFocus
          disabled={downloading}
          onClick={handleDownload}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-5 py-3 text-sm font-bold text-slate-950 transition hover:brightness-110 disabled:opacity-60"
        >
          <Download className="h-4 w-4" />
          <span>{t.shareDownloadBtn}</span>
        </button>
      </div>
    </NativeDialog>
  );
}
