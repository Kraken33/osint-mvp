"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  MapPin,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trees,
} from "lucide-react";
import { trackEvent } from "@/lib/analytics/track";
import { ONBOARDING_TRANSLATIONS } from "@/lib/i18n/onboardingTranslations";
import { TREE_TRANSLATIONS } from "@/lib/i18n/treeTranslations";
import {
  addParentsToTree,
  createExampleTree,
  formatPersonDisplayName,
  hasPersonAnyName,
  type FamilyTreeState,
} from "@/lib/tree/treeTypes";
import type { Locale } from "@/lib/types";

interface CitizenshipTreeWizardProps {
  locale: Locale;
  tree: FamilyTreeState;
  onChange: (next: FamilyTreeState) => void;
  onSubmitSearch: () => void;
  onSwitchToVisualTree: () => void;
}

type WizardPhase = "select" | "fill" | "review";

function readWizardRouteFromUrl(fallbackPhase: WizardPhase): {
  phase: WizardPhase;
  slotIdx: number;
} {
  if (typeof window === "undefined") {
    return { phase: fallbackPhase, slotIdx: 0 };
  }
  const params = new URLSearchParams(window.location.search);
  const rawStep = params.get("wstep");
  const parsedPhase: WizardPhase =
    rawStep === "select" || rawStep === "fill" || rawStep === "review"
      ? rawStep
      : fallbackPhase;
  const rawSlot = Number.parseInt(params.get("slot") ?? "0", 10);
  const slotIdx = Number.isFinite(rawSlot) && rawSlot >= 0 ? rawSlot : 0;
  return { phase: parsedPhase, slotIdx };
}

function buildWizardStepUrl(nextPhase: WizardPhase, slotIdx?: number): string {
  const params = new URLSearchParams(window.location.search);
  params.set("intent", "citizenship");
  params.set("mode", "wizard");
  params.set("wstep", nextPhase);
  if (nextPhase === "fill") {
    params.set("slot", String(Math.max(0, slotIdx ?? 0)));
  } else {
    params.delete("slot");
  }
  return `${window.location.pathname}?${params.toString()}`;
}

function ensureNodeInTree(
  tree: FamilyTreeState,
  nodeId: string
): FamilyTreeState {
  if (tree[nodeId]) return tree;
  let next = tree;
  const parts = nodeId.split(".");
  let current = "self";
  for (let i = 1; i < parts.length; i += 1) {
    next = addParentsToTree(next, current);
    current = `${current}.${parts[i]}`;
  }
  return next;
}

export function CitizenshipTreeWizard({
  locale,
  tree,
  onChange,
  onSubmitSearch,
  onSwitchToVisualTree,
}: CitizenshipTreeWizardProps) {
  const t = ONBOARDING_TRANSLATIONS[locale];
  const cw = t.citizenshipWizard;
  const fields = TREE_TRANSLATIONS[locale].fields;
  const treeT = TREE_TRANSLATIONS[locale].tree;

  const initialSelected = useMemo(() => {
    const filledIds = cw.slots
      .map((s) => s.nodeId)
      .filter((id) => tree[id] && hasPersonAnyName(tree[id]));
    return filledIds.length > 0 ? filledIds : ["self.m.m", "self.m.f"];
  }, [cw.slots, tree]);

  const [phase, setPhase] = useState<WizardPhase>(() => {
    const filledCount = Object.values(tree).filter(hasPersonAnyName).length;
    return filledCount > 0 ? "review" : "select";
  });
  const [selectedIds, setSelectedIds] = useState<string[]>(initialSelected);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectError, setSelectError] = useState<string | null>(null);

  const firstInputRef = useRef<HTMLInputElement | null>(null);
  const wizardHistoryDepthRef = useRef(0);
  const selectedCountRef = useRef(selectedIds.length);
  const filledCountRef = useRef(
    Object.values(tree).filter(hasPersonAnyName).length
  );

  useEffect(() => {
    selectedCountRef.current = selectedIds.length;
  }, [selectedIds.length]);

  useEffect(() => {
    filledCountRef.current = Object.values(tree).filter(hasPersonAnyName).length;
  }, [tree]);

  useEffect(() => {
    const syncFromUrl = () => {
      if (window.location.pathname !== "/tree") return;
      const params = new URLSearchParams(window.location.search);
      if (params.get("scanId") || params.get("mode") === "tree") return;
      const fallback: WizardPhase =
        filledCountRef.current > 0 ? "review" : "select";
      const next = readWizardRouteFromUrl(fallback);
      setPhase(next.phase);
      setCurrentIdx(
        Math.min(next.slotIdx, Math.max(0, selectedCountRef.current - 1))
      );
    };

    syncFromUrl();
    const onPopState = () => {
      wizardHistoryDepthRef.current = Math.max(
        0,
        wizardHistoryDepthRef.current - 1
      );
      syncFromUrl();
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigateWizard = (nextPhase: WizardPhase, nextIdx = 0) => {
    if (typeof window !== "undefined") {
      const nextUrl = buildWizardStepUrl(nextPhase, nextIdx);
      const currentUrl = `${window.location.pathname}${window.location.search}`;
      if (nextUrl !== currentUrl) {
        window.history.pushState(null, "", nextUrl);
        wizardHistoryDepthRef.current += 1;
      }
    }
    setCurrentIdx(nextIdx);
    setPhase(nextPhase);
  };

  const navigateWizardBack = (fallbackPhase: WizardPhase, fallbackIdx = 0) => {
    if (typeof window !== "undefined" && wizardHistoryDepthRef.current > 0) {
      window.history.back();
      return;
    }
    if (typeof window !== "undefined") {
      window.history.replaceState(
        null,
        "",
        buildWizardStepUrl(fallbackPhase, fallbackIdx)
      );
    }
    setCurrentIdx(fallbackIdx);
    setPhase(fallbackPhase);
  };

  useEffect(() => {
    if (phase === "fill") {
      const timer = window.setTimeout(() => {
        firstInputRef.current?.focus();
      }, 40);
      return () => window.clearTimeout(timer);
    }
  }, [phase, currentIdx]);

  const activeNodeId = selectedIds[currentIdx] ?? selectedIds[0] ?? "self.m.m";
  const activeSlot =
    cw.slots.find((s) => s.nodeId === activeNodeId) ?? cw.slots[0];
  const activePerson = tree[activeNodeId];

  const filledAncestors = useMemo(() => {
    return cw.slots
      .map((slot) => ({ slot, person: tree[slot.nodeId] }))
      .filter((item) => item.person && hasPersonAnyName(item.person));
  }, [cw.slots, tree]);

  const toggleSlot = (nodeId: string) => {
    setSelectError(null);
    setSelectedIds((prev) =>
      prev.includes(nodeId)
        ? prev.filter((id) => id !== nodeId)
        : [...prev, nodeId]
    );
  };

  const handleStartFilling = () => {
    if (selectedIds.length === 0) {
      setSelectError(cw.selectEmptyError);
      return;
    }
    let nextTree = tree;
    for (const id of selectedIds) {
      nextTree = ensureNodeInTree(nextTree, id);
    }
    onChange(nextTree);
    navigateWizard("fill", 0);
    trackEvent("citizenship_wizard_started", {
      locale,
      selectedCount: selectedIds.length,
    });
  };

  const handleFieldChange = (
    field: "firstName" | "lastName" | "middleName" | "birthPlace" | "birthYear",
    value: string
  ) => {
    const ensured = ensureNodeInTree(tree, activeNodeId);
    const existing = ensured[activeNodeId];
    if (!existing) return;
    onChange({
      ...ensured,
      [activeNodeId]: {
        ...existing,
        [field]: value,
      },
    });
  };

  const handleStepNext = () => {
    if (currentIdx + 1 < selectedIds.length) {
      navigateWizard("fill", currentIdx + 1);
    } else {
      navigateWizard("review", 0);
    }
  };

  const handleFillExample = () => {
    const example = createExampleTree(locale);
    onChange(example);
    setSelectedIds(["self.m.m", "self.m.f", "self.f.m", "self.f.f"]);
    navigateWizard("review", 0);
    trackEvent("tree_example_used", { locale, mode: "wizard" });
  };

  const handleEditSingle = (nodeId: string) => {
    const ensured = ensureNodeInTree(tree, nodeId);
    onChange(ensured);
    const idx = selectedIds.indexOf(nodeId);
    if (idx >= 0) {
      navigateWizard("fill", idx);
    } else {
      const nextIdx = selectedIds.length;
      setSelectedIds((prev) => [...prev, nodeId]);
      navigateWizard("fill", nextIdx);
    }
  };

  return (
    <section className="mx-auto max-w-2xl rounded-2xl border border-stone-200 bg-white p-5 shadow-lg shadow-stone-900/5 sm:p-7">
      {/* PHASE 1: SELECT WHICH ANCESTORS YOU KNOW */}
      {phase === "select" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2A6F4E]/30 bg-[#EEF7F2] px-3 py-1 text-[11px] font-bold text-[#1E4F38]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {cw.badge}
            </span>

            <button
              type="button"
              onClick={handleFillExample}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-[#FDF8EE] px-3 py-1.5 text-xs font-semibold text-[#8A6120] transition hover:border-[#B8873B]"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{treeT.fillExample}</span>
            </button>
          </div>

          <div>
            <h2 className="text-xl font-extrabold text-[#172B4D] sm:text-2xl">
              {cw.stepSelectTitle}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
              {cw.stepSelectSub}
            </p>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {cw.slots.map((slot) => {
              const checked = selectedIds.includes(slot.nodeId);
              const existing = tree[slot.nodeId];
              const alreadyFilled = Boolean(
                existing && hasPersonAnyName(existing)
              );

              return (
                <button
                  key={slot.nodeId}
                  type="button"
                  aria-pressed={checked}
                  onClick={() => toggleSlot(slot.nodeId)}
                  className={`flex min-h-16 items-start justify-between gap-3 rounded-xl border-2 p-3.5 text-left transition ${
                    checked
                      ? "border-[#172B4D] bg-[#F8F7F4] shadow-xs"
                      : "border-stone-200 bg-white hover:border-stone-300"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#172B4D]">
                      {slot.label}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500">
                      {alreadyFilled
                        ? formatPersonDisplayName(existing!) ||
                          existing?.birthPlace
                        : slot.hint}
                    </div>
                  </div>
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                      checked
                        ? "border-[#172B4D] bg-[#172B4D] text-white"
                        : "border-stone-300 bg-white"
                    }`}
                  >
                    {checked && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  </span>
                </button>
              );
            })}
          </div>

          {selectError && (
            <p role="alert" className="text-xs font-semibold text-rose-700">
              {selectError}
            </p>
          )}

          <button
            type="button"
            onClick={handleStartFilling}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-[#172B4D]/15 transition hover:bg-[#1E3A68] sm:text-base"
          >
            <span>{cw.startFillingBtn(selectedIds.length)}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="text-center">
            <button
              type="button"
              onClick={onSwitchToVisualTree}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 underline-offset-2 transition hover:text-[#172B4D] hover:underline"
            >
              <Trees className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{cw.switchToVisualTree}</span>
            </button>
          </div>
        </div>
      )}

      {/* PHASE 2: FILL ONE ANCESTOR PER STEP */}
      {phase === "fill" && activeSlot && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleStepNext();
          }}
          noValidate
          className="space-y-5"
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  if (currentIdx > 0) {
                    navigateWizardBack("fill", currentIdx - 1);
                  } else {
                    navigateWizardBack("select", 0);
                  }
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-[#172B4D]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.backBtn}</span>
              </button>
              <span className="font-mono text-xs font-bold text-[#8A6120]">
                {cw.stepPersonProgress(currentIdx + 1, selectedIds.length)}
              </span>
            </div>

            <div className="flex gap-1" aria-hidden="true">
              {selectedIds.map((id, i) => (
                <div
                  key={id}
                  className={`h-1.5 flex-1 rounded-full ${
                    i <= currentIdx ? "bg-[#172B4D]" : "bg-stone-200"
                  }`}
                />
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-xl font-extrabold text-[#172B4D] sm:text-2xl">
              {activeSlot.label}
            </h2>
            <p className="mt-1 text-xs text-slate-600">{cw.cardHintPre1945}</p>
          </div>

          <div className="space-y-3.5">
            <div>
              <label
                htmlFor="cw-last"
                className="mb-1 block text-xs font-bold text-[#172B4D] sm:text-sm"
              >
                {fields.lastName}
              </label>
              <input
                ref={firstInputRef}
                id="cw-last"
                name="lastName"
                type="text"
                autoComplete="off"
                enterKeyHint="next"
                value={activePerson?.lastName ?? ""}
                onChange={(e) => handleFieldChange("lastName", e.target.value)}
                placeholder={fields.lastNamePlaceholder}
                className="roots-input min-h-12 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-base text-[#172B4D] placeholder-slate-400 focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#172B4D]/15"
              />
              {(activeSlot.relation === "maternal_gm" ||
                activeSlot.relation === "paternal_gm" ||
                activeSlot.relation === "mother" ||
                activeSlot.relation === "great_gm") && (
                <p className="mt-1 text-[11px] text-[#8A6120]">
                  {cw.lastNameHintMaiden}
                </p>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="cw-first"
                  className="mb-1 block text-xs font-bold text-slate-700 sm:text-sm"
                >
                  {fields.firstName}
                </label>
                <input
                  id="cw-first"
                  name="firstName"
                  type="text"
                  autoComplete="off"
                  enterKeyHint="next"
                  value={activePerson?.firstName ?? ""}
                  onChange={(e) =>
                    handleFieldChange("firstName", e.target.value)
                  }
                  placeholder={fields.firstNamePlaceholder}
                  className="roots-input min-h-12 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-base text-[#172B4D] placeholder-slate-400 focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#172B4D]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="cw-middle"
                  className="mb-1 block text-xs font-bold text-slate-700 sm:text-sm"
                >
                  {fields.middleName}
                </label>
                <input
                  id="cw-middle"
                  name="middleName"
                  type="text"
                  autoComplete="off"
                  enterKeyHint="next"
                  value={activePerson?.middleName ?? ""}
                  onChange={(e) =>
                    handleFieldChange("middleName", e.target.value)
                  }
                  placeholder={fields.middleNamePlaceholder}
                  className="roots-input min-h-12 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-base text-[#172B4D] placeholder-slate-400 focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#172B4D]/15"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-[1fr_7.5rem]">
              <div>
                <label
                  htmlFor="cw-place"
                  className="mb-1 block text-xs font-bold text-[#172B4D] sm:text-sm"
                >
                  {fields.birthPlace}
                </label>
                <input
                  id="cw-place"
                  name="birthPlace"
                  type="text"
                  autoComplete="off"
                  enterKeyHint="next"
                  value={activePerson?.birthPlace ?? ""}
                  onChange={(e) =>
                    handleFieldChange("birthPlace", e.target.value)
                  }
                  placeholder={fields.birthPlacePlaceholder}
                  className="roots-input min-h-12 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-base text-[#172B4D] placeholder-slate-400 focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#172B4D]/15"
                />
              </div>
              <div>
                <label
                  htmlFor="cw-year"
                  className="mb-1 block text-xs font-bold text-slate-700 sm:text-sm"
                >
                  {fields.birthYear}
                </label>
                <input
                  id="cw-year"
                  name="birthYear"
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  autoComplete="off"
                  enterKeyHint="done"
                  value={activePerson?.birthYear ?? ""}
                  onChange={(e) =>
                    handleFieldChange(
                      "birthYear",
                      e.target.value.replace(/[^\d]/g, "").slice(0, 4)
                    )
                  }
                  placeholder={fields.birthYearPlaceholder}
                  className="roots-input min-h-12 w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-base text-[#172B4D] placeholder-slate-400 focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#172B4D]/15"
                />
              </div>
            </div>

            {/* Popular city chips */}
            <div className="flex flex-wrap gap-1.5">
              {cw.popularCities.map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => handleFieldChange("birthPlace", city)}
                  className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                    (activePerson?.birthPlace ?? "").toLowerCase() ===
                    city.toLowerCase()
                      ? "border-[#172B4D] bg-[#172B4D] text-white"
                      : "border-stone-200 bg-[#F8F7F4] text-slate-600 hover:border-[#B8873B]"
                  }`}
                >
                  {city}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleStepNext}
              className="flex min-h-12 items-center justify-center rounded-xl border border-stone-300 bg-[#F8F7F4] px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-[#172B4D] hover:bg-white"
            >
              {cw.skipPersonBtn}
            </button>
            <button
              type="submit"
              className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#1E3A68]"
            >
              <span>{cw.nextPersonBtn}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </form>
      )}

      {/* PHASE 3: REVIEW & LAUNCH FREE SCAN */}
      {phase === "review" && (
        <div className="space-y-5">
          <div>
            <h2 className="text-xl font-extrabold text-[#172B4D] sm:text-2xl">
              {cw.reviewTitle}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
              {cw.reviewSub}
            </p>
          </div>

          {filledAncestors.length > 0 ? (
            <ul className="space-y-2.5">
              {filledAncestors.map(({ slot, person }) => (
                <li
                  key={slot.nodeId}
                  className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-[#F8F7F4] p-3.5"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#2A6F4E]">
                      {slot.label}
                    </div>
                    <div className="mt-0.5 truncate text-sm font-bold text-[#172B4D]">
                      {formatPersonDisplayName(person!) || person?.birthPlace}
                    </div>
                    {(person?.birthPlace || person?.birthYear) && (
                      <div className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-600">
                        <MapPin className="h-3 w-3 text-[#B8873B]" aria-hidden="true" />
                        <span>
                          {[person.birthPlace, person.birthYear]
                            .filter(Boolean)
                            .join(", ")}
                        </span>
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleEditSingle(slot.nodeId)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#172B4D] transition hover:border-[#172B4D]"
                  >
                    <Pencil className="h-3 w-3" aria-hidden="true" />
                    <span>{cw.editPersonBtn}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-xl border border-dashed border-stone-300 bg-[#F8F7F4] p-5 text-center text-xs text-slate-600">
              {treeT.validationEmpty}
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => navigateWizard("select", 0)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-xs font-bold text-[#172B4D] transition hover:border-[#172B4D]"
            >
              <Plus className="h-3.5 w-3.5 text-[#B8873B]" aria-hidden="true" />
              <span>{cw.addAnotherBtn.replace(/^\+\s*/, "")}</span>
            </button>

            <button
              type="button"
              onClick={onSwitchToVisualTree}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-[#F8F7F4] px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:text-[#172B4D]"
            >
              <Trees className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{cw.switchToVisualTree}</span>
            </button>
          </div>

          <button
            type="button"
            disabled={filledAncestors.length === 0}
            onClick={onSubmitSearch}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-[#172B4D]/15 transition hover:bg-[#1E3A68] disabled:cursor-not-allowed disabled:opacity-50 sm:text-base"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>{cw.runSearchBtn}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}
