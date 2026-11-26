"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Compass,
  HelpCircle,
  Loader2,
  MapPin,
  RotateCcw,
  Search,
  Sparkles,
  UserCheck,
  Users,
} from "lucide-react";
import { COUNTRY_META, TRANSLATIONS } from "@/lib/i18n/translations";
import type {
  CandidateProfile,
  FamilyClues,
  Locale,
  LookupResponse,
  ScanInput,
} from "@/lib/types";

interface WizardDemoPreset {
  id: string;
  label: Record<Locale, string>;
  firstName: string;
  lastName: string;
  maidenSurname?: string;
}

const WIZARD_DEMOS: WizardDemoPreset[] = [
  {
    id: "abram_schneider",
    label: {
      en: "🇩🇪🇷🇴 Abram Schneider",
      ru: "🇩🇪🇷🇴 Абрам Шнайдер",
      uk: "🇩🇪🇷🇴 Абрам Шнайдер",
    },
    firstName: "Абрам",
    lastName: "Шнайдер",
  },
  {
    id: "maria_kogan",
    label: {
      en: "🇮🇱🇩🇪 Maria Kogan",
      ru: "🇮🇱🇩🇪 Мария Коган",
      uk: "🇮🇱🇩🇪 Марія Коган",
    },
    firstName: "Мария",
    lastName: "Коган",
  },
  {
    id: "ivan_kovalchuk",
    label: {
      en: "🇵🇱 Ivan Kovalchuk",
      ru: "🇵🇱 Иван Ковальчук",
      uk: "🇵🇱 Іван Ковальчук",
    },
    firstName: "Иван",
    lastName: "Ковальчук",
  },
  {
    id: "nomatch_demo",
    label: {
      en: "€0 No-Match Test",
      ru: "€0 Тест без находок",
      uk: "€0 Тест без знахідок",
    },
    firstName: "Алексей",
    lastName: "Тестовыйнеизвестный",
  },
];

type EraFilter = "all" | "pre1900" | "1900_1925" | "1926_1945" | "post1945";

interface RootsWizardProps {
  locale: Locale;
  step: 1 | 2 | 3;
  isScanning: boolean;
  onStepChange: (step: 1 | 2 | 3) => void;
  onRunScan: (payload: ScanInput) => Promise<void>;
  onResetAll: () => void;
}

export function RootsWizard({
  locale,
  step,
  isScanning,
  onStepChange,
  onRunScan,
  onResetAll,
}: RootsWizardProps) {
  const t = TRANSLATIONS[locale];
  const w = t.wizard;

  // Step 1 state
  const [firstName, setFirstName] = useState("Абрам");
  const [lastName, setLastName] = useState("Шнайдер");
  const [showMaiden, setShowMaiden] = useState(false);
  const [maidenSurname, setMaidenSurname] = useState("");
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);

  // Step 2 disambiguation state
  const [lookupData, setLookupData] = useState<LookupResponse | null>(null);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(
    null
  );
  const [cityInput, setCityInput] = useState("");
  const [cityUnknown, setCityUnknown] = useState(false);
  const [eraFilter, setEraFilter] = useState<EraFilter>("all");
  const [clues, setClues] = useState<FamilyClues>({});
  const [scanStepIdx, setScanStepIdx] = useState(0);

  useEffect(() => {
    if (!isScanning) return;
    const interval = setInterval(() => {
      setScanStepIdx((prev) => (prev + 1) % t.scanSteps.length);
    }, 850);
    return () => clearInterval(interval);
  }, [isScanning, t.scanSteps.length]);

  const runLookup = async (
    fName = firstName,
    lName = lastName,
    mName = maidenSurname
  ) => {
    const cleanLast = lName.trim();
    if (!cleanLast) return;

    setIsLookingUp(true);
    setLookupError(null);
    setSelectedCandidateId(null);
    setCityInput("");
    setCityUnknown(false);
    setEraFilter("all");
    setClues({});

    try {
      const res = await fetch("/api/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: fName.trim(),
          lastName: cleanLast,
          maidenSurname: mName.trim() || undefined,
          locale,
        }),
      });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        throw new Error(err.error || "Lookup failed");
      }
      const data = (await res.json()) as LookupResponse;
      setLookupData(data);

      // Auto-select if there is exactly 1 exact-name match
      if (data.candidates.length === 1) {
        setSelectedCandidateId(data.candidates[0].id);
        if (data.candidates[0].birthLocation) {
          setCityInput(data.candidates[0].birthLocation);
        }
      }
      onStepChange(2);
    } catch (e) {
      setLookupError(e instanceof Error ? e.message : "Lookup failed");
    } finally {
      setIsLookingUp(false);
    }
  };

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    void runLookup();
  };

  const applyDemo = (demo: WizardDemoPreset) => {
    setFirstName(demo.firstName);
    setLastName(demo.lastName);
    setMaidenSurname(demo.maidenSurname ?? "");
    setShowMaiden(Boolean(demo.maidenSurname));
    void runLookup(demo.firstName, demo.lastName, demo.maidenSurname ?? "");
  };

  const filteredCandidates = useMemo(() => {
    if (!lookupData) return [];
    return lookupData.candidates.filter((c) => {
      if (eraFilter === "all") return true;
      if (!c.birthYear) return false;
      if (eraFilter === "pre1900") return c.birthYear < 1900;
      if (eraFilter === "1900_1925")
        return c.birthYear >= 1900 && c.birthYear <= 1925;
      if (eraFilter === "1926_1945")
        return c.birthYear >= 1926 && c.birthYear <= 1945;
      return c.birthYear > 1945;
    });
  }, [lookupData, eraFilter]);

  const selectedCandidate: CandidateProfile | null = useMemo(() => {
    if (!lookupData || !selectedCandidateId) return null;
    return (
      lookupData.candidates.find((c) => c.id === selectedCandidateId) ?? null
    );
  }, [lookupData, selectedCandidateId]);

  const handleSelectCandidate = (candidate: CandidateProfile | null) => {
    if (!candidate) {
      setSelectedCandidateId(null);
      return;
    }
    setSelectedCandidateId(candidate.id);
    if (candidate.birthLocation && !cityInput) {
      setCityInput(candidate.birthLocation);
      setCityUnknown(false);
    }
  };

  const handleAnalyze = async () => {
    const surnames = [
      lastName.trim(),
      ...(maidenSurname.trim() ? [maidenSurname.trim()] : []),
    ].filter(Boolean);

    setScanStepIdx(0);
    await onRunScan({
      firstName: firstName.trim() || undefined,
      surnames,
      birthplace: cityUnknown ? undefined : cityInput.trim() || undefined,
      birthYear: selectedCandidate?.birthYear,
      selectedCandidate,
      clues,
      locale,
    });
  };

  const toggleClue = (key: keyof FamilyClues) => {
    setClues((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section className="rounded-2xl border border-slate-800/90 bg-slate-950/85 p-5 shadow-2xl shadow-black/50 backdrop-blur-md sm:p-7">
      {/* 3-Step Visual Stepper */}
      <nav aria-label="Wizard Progress" className="mb-6">
        <ol className="grid grid-cols-3 gap-2 sm:gap-4">
          {(
            [
              { num: 1, label: w.step1Label },
              { num: 2, label: w.step2Label },
              { num: 3, label: w.step3Label },
            ] as const
          ).map((item) => {
            const isCurrent = step === item.num;
            const isDone = step > item.num;
            return (
              <li
                key={item.num}
                aria-current={isCurrent ? "step" : undefined}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition sm:text-sm ${
                  isCurrent
                    ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-200"
                    : isDone
                      ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-200"
                      : "border-slate-800 bg-slate-900/60 text-slate-500"
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    isCurrent
                      ? "bg-emerald-500 text-slate-950"
                      : isDone
                        ? "bg-cyan-500/30 text-cyan-200"
                        : "bg-slate-800 text-slate-400"
                  }`}
                >
                  {isDone ? "✓" : item.num}
                </span>
                <span className="truncate">{item.label}</span>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* STEP 1: JUST NAME & SURNAME */}
      {step === 1 && (
        <div className="space-y-5">
          <div>
            <h2 className="text-lg font-bold text-white sm:text-xl">
              {w.step1Title}
            </h2>
            <p className="mt-1 text-xs text-slate-300 sm:text-sm">
              {w.step1Subtitle}
            </p>
          </div>

          <form onSubmit={handleStep1Submit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="wizard-firstname"
                  className="mb-1.5 block text-sm font-medium text-slate-200"
                >
                  {w.firstNameLabel}
                </label>
                <input
                  id="wizard-firstname"
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder={w.firstNamePlaceholder}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-3 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="wizard-lastname"
                  className="mb-1.5 block text-sm font-medium text-slate-200"
                >
                  {w.lastNameLabel} <span className="text-emerald-400">*</span>
                </label>
                <input
                  id="wizard-lastname"
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder={w.lastNamePlaceholder}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-3 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            {!showMaiden ? (
              <button
                type="button"
                onClick={() => setShowMaiden(true)}
                className="text-xs font-semibold text-cyan-300 hover:underline"
              >
                {w.addMaidenBtn}
              </button>
            ) : (
              <div>
                <label
                  htmlFor="wizard-maiden"
                  className="mb-1.5 block text-xs font-medium text-slate-300"
                >
                  {w.maidenLabel}
                </label>
                <input
                  id="wizard-maiden"
                  type="text"
                  value={maidenSurname}
                  onChange={(e) => setMaidenSurname(e.target.value)}
                  placeholder={w.maidenPlaceholder}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none sm:max-w-sm"
                />
              </div>
            )}

            {lookupError && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
                {lookupError}
              </div>
            )}

            <button
              type="submit"
              disabled={isLookingUp || !lastName.trim()}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:brightness-110 disabled:opacity-60 sm:text-base"
            >
              {isLookingUp ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>{w.searchingLookup}</span>
                </>
              ) : (
                <>
                  <Search className="h-5 w-5" />
                  <span>{w.searchRootsBtn}</span>
                </>
              )}
            </button>
          </form>

          {/* 1-Click Guided Demos */}
          <div className="border-t border-slate-800/80 pt-4">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              {w.quickDemosLabel}
            </p>
            <div className="flex flex-wrap gap-2">
              {WIZARD_DEMOS.map((demo) => (
                <button
                  key={demo.id}
                  type="button"
                  disabled={isLookingUp}
                  onClick={() => applyDemo(demo)}
                  className="rounded-lg border border-slate-700/80 bg-slate-900/90 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-emerald-500/60 hover:bg-slate-800 disabled:opacity-50"
                >
                  {demo.label[locale]}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: DISAMBIGUATION (PICK MATCHING PERSON OR CITY/REGION) */}
      {step === 2 && lookupData && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white sm:text-xl">
                {lookupData.candidates.length > 0
                  ? w.step2TitleFound
                  : w.step2TitleZero}
              </h2>
              <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                {w.step2Subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onStepChange(1)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{w.backBtn}</span>
            </button>
          </div>

          {/* Surname Origin Signal Banner (if detected immediately on Step 1) */}
          {lookupData.surnameSignals.length > 0 && (
            <div className="flex flex-wrap gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
              {lookupData.surnameSignals.map((sig) => (
                <div
                  key={`${sig.surname}-${sig.origin}`}
                  className="flex flex-wrap items-center gap-2 text-xs text-emerald-100"
                >
                  <span className="font-bold text-emerald-300">
                    {sig.surname}:
                  </span>
                  <span>{sig.reason[locale]}</span>
                </div>
              ))}
            </div>
          )}

          {/* City / Region Disambiguation Box */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
            <label
              htmlFor="wizard-city"
              className="flex items-center gap-2 text-sm font-semibold text-white"
            >
              <Compass className="h-4 w-4 text-cyan-400" />
              <span>{w.cityFilterTitle}</span>
            </label>

            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="wizard-city"
                  type="text"
                  value={cityUnknown ? "" : cityInput}
                  disabled={cityUnknown}
                  onChange={(e) => {
                    setCityUnknown(false);
                    setCityInput(e.target.value);
                  }}
                  placeholder={w.cityFilterPlaceholder}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pl-9 pr-3.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none disabled:opacity-50"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setCityUnknown((v) => !v);
                  if (!cityUnknown) setCityInput("");
                }}
                aria-pressed={cityUnknown}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
                  cityUnknown
                    ? "border-amber-500/60 bg-amber-500/15 text-amber-200"
                    : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
                }`}
              >
                <HelpCircle className="h-3.5 w-3.5" />
                <span>{w.unknownCityBtn}</span>
              </button>
            </div>

            {/* Ranked Suggested Regions */}
            <div>
              <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                {w.suggestedRegionsLabel}
              </p>
              <div className="flex flex-wrap gap-2">
                {lookupData.suggestedRegions.map((reg) => {
                  const active = !cityUnknown && cityInput === reg.cityQuery;
                  const meta = COUNTRY_META[reg.country];
                  return (
                    <button
                      key={reg.id}
                      type="button"
                      onClick={() => {
                        setCityUnknown(false);
                        setCityInput(reg.cityQuery);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition ${
                        active
                          ? "border-emerald-500 bg-emerald-500/20 font-semibold text-emerald-200"
                          : "border-slate-700/80 bg-slate-950 text-slate-300 hover:border-slate-500"
                      }`}
                    >
                      <span>{meta.flag}</span>
                      <span>{reg.label[locale]}</span>
                      <span className="text-[10px] text-slate-400">
                        ({reg.eraHint})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Candidates List (if any archive matches found) */}
          {lookupData.candidates.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                  <Users className="h-4 w-4 text-emerald-400" />
                  <span>
                    {w.candidatesTitle} ({filteredCandidates.length})
                  </span>
                </h3>

                {/* Birth Era Filter Chips */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-slate-400">
                    {w.decadeFilterLabel}
                  </span>
                  {(
                    [
                      ["all", w.allDecadesLabel],
                      ["pre1900", "<1900"],
                      ["1900_1925", "1900–1925"],
                      ["1926_1945", "1926–1945"],
                      ["post1945", "1946+"],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setEraFilter(key)}
                      className={`rounded-md px-2 py-1 text-[11px] font-medium transition ${
                        eraFilter === key
                          ? "bg-cyan-500 text-slate-950"
                          : "bg-slate-900 text-slate-400 hover:text-white"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {filteredCandidates.map((cand) => {
                  const isSelected = selectedCandidateId === cand.id;
                  return (
                    <button
                      key={cand.id}
                      type="button"
                      onClick={() =>
                        handleSelectCandidate(isSelected ? null : cand)
                      }
                      aria-pressed={isSelected}
                      className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition ${
                        isSelected
                          ? "border-emerald-500 bg-emerald-500/15 shadow-md shadow-emerald-500/10"
                          : "border-slate-800 bg-slate-900/80 hover:border-slate-600"
                      }`}
                    >
                      <div className="flex w-full items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-sm font-bold text-white">
                              {cand.fullName}
                            </span>
                            {isSelected && (
                              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                            )}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-300">
                            {cand.birthYear && (
                              <span className="inline-flex items-center gap-1 font-mono text-cyan-300">
                                <Calendar className="h-3 w-3" />
                                {cand.birthYear}
                              </span>
                            )}
                            {cand.birthLocation && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3 w-3 text-slate-400" />
                                {cand.birthLocation}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-col items-end gap-1">
                          <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                            {cand.source}
                          </span>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                              cand.matchType === "exact_name"
                                ? "bg-emerald-500/20 text-emerald-300"
                                : "bg-slate-800 text-slate-400"
                            }`}
                          >
                            {cand.matchType === "exact_name"
                              ? w.exactMatchBadge
                              : w.branchMatchBadge}
                          </span>
                        </div>
                      </div>

                      {cand.detectedCountries.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {cand.detectedCountries.map((c) => (
                            <span
                              key={c}
                              className="rounded-full border border-slate-700 bg-slate-950 px-2 py-0.5 text-[10px] text-slate-200"
                            >
                              {COUNTRY_META[c].flag} {COUNTRY_META[c].names[locale]}
                            </span>
                          ))}
                        </div>
                      )}
                    </button>
                  );
                })}

                {/* Explicit "None of these" card */}
                <button
                  type="button"
                  onClick={() => handleSelectCandidate(null)}
                  aria-pressed={selectedCandidateId === null}
                  className={`flex flex-col justify-center rounded-xl border border-dashed p-3.5 text-left transition ${
                    selectedCandidateId === null
                      ? "border-cyan-500/70 bg-cyan-500/10"
                      : "border-slate-700 bg-slate-950/60 hover:border-slate-500"
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-bold text-white sm:text-sm">
                    <UserCheck className="h-4 w-4 text-cyan-300" />
                    <span>{w.noneOfTheseTitle}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    {w.noneOfTheseSub}
                  </p>
                </button>
              </div>
            </div>
          )}

          {/* Optional Clues Disclosure (keeps UI clean) */}
          <details className="rounded-xl border border-slate-800 bg-slate-900/50 p-3.5">
            <summary className="cursor-pointer text-xs font-semibold text-slate-300 hover:text-white">
              {w.optionalCluesToggle}
            </summary>
            <div className="mt-3 flex flex-wrap gap-2">
              {(
                [
                  ["germanRoots", t.clueGerman],
                  ["jewishRoots", t.clueJewish],
                  ["polishOrRomanianRoots", t.cluePolishRomanian],
                  ["sovietDeportationOrWwii", t.clueDeportation],
                  ["alreadyIsraeliCitizen", t.clueIsraelCitizen],
                ] as const
              ).map(([key, label]) => {
                const checked = Boolean(clues[key]);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleClue(key)}
                    aria-pressed={checked}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                      checked
                        ? key === "alreadyIsraeliCitizen"
                          ? "border-amber-500/60 bg-amber-500/15 text-amber-200"
                          : "border-emerald-500/60 bg-emerald-500/15 text-emerald-200"
                        : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
                    }`}
                  >
                    {checked ? "✓ " : "+ "}
                    {label}
                  </button>
                );
              })}
            </div>
          </details>

          {/* Analyze CTA + Progress */}
          <div>
            <button
              type="button"
              disabled={isScanning}
              onClick={handleAnalyze}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:brightness-110 disabled:opacity-60 sm:text-base"
            >
              {isScanning ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>{t.scanningLabel}</span>
                </>
              ) : (
                <>
                  <span>{w.analyzeBenefitsBtn}</span>
                  <ArrowRight className="h-5 w-5" />
                </>
              )}
            </button>

            {isScanning && (
              <div className="mt-3 rounded-xl border border-emerald-500/30 bg-slate-900/90 p-3 font-mono text-xs text-emerald-300">
                <div className="flex items-center justify-between gap-2">
                  <span>&gt; {t.scanSteps[scanStepIdx]}</span>
                  <span className="text-slate-400">
                    {scanStepIdx + 1}/{t.scanSteps.length}
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-500"
                    style={{
                      width: `${((scanStepIdx + 1) / t.scanSteps.length) * 100}%`,
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* STEP 3: SUMMARY BAR ABOVE RESULTS */}
      {step === 3 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-slate-200">
            <span className="font-bold text-white">
              {[firstName, lastName, maidenSurname].filter(Boolean).join(" ")}
            </span>
            {selectedCandidate && (
              <span className="ml-2 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-xs text-emerald-300">
                {selectedCandidate.fullName}
                {selectedCandidate.birthYear
                  ? ` (${selectedCandidate.birthYear})`
                  : ""}
              </span>
            )}
            {!cityUnknown && cityInput.trim() && (
              <span className="ml-2 text-xs text-cyan-300">
                📍 {cityInput.trim()}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onStepChange(2)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-500/50 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{w.step3RefineBtn}</span>
            </button>
            <button
              type="button"
              onClick={onResetAll}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{w.step3NewSearchBtn}</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
