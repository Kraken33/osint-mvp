"use client";

import { useMemo, useRef, useState } from "react";
import {
  Check,
  Download,
  Eraser,
  Plus,
  Search,
  Sparkles,
  Trees,
  X,
} from "lucide-react";
import { LocalhostPrefillButton } from "@/components/LocalhostPrefillButton";
import { trackEvent } from "@/lib/analytics/track";
import { TREE_TRANSLATIONS } from "@/lib/i18n/treeTranslations";
import { downloadTreeAsGedcom } from "@/lib/tree/gedcomExport";
import {
  addParentsToTree,
  createExampleTree,
  createInitialTree,
  hasPersonAnyName,
  removeParentsFromTree,
  type FamilyTreeState,
  type TreePerson,
} from "@/lib/tree/treeTypes";
import type { Locale } from "@/lib/types";

interface RootsTreeBuilderProps {
  locale: Locale;
  tree: FamilyTreeState;
  onChange: (next: FamilyTreeState) => void;
  onSubmitSearch: () => void;
}

type TreeEditableField =
  | "firstName"
  | "lastName"
  | "middleName"
  | "birthPlace"
  | "birthYear";

interface PersonCardProps {
  node: TreePerson;
  locale: Locale;
  hasError?: boolean;
  firstInputRef?: React.RefObject<HTMLInputElement | null>;
  onFieldChange: (
    nodeId: string,
    field: TreeEditableField,
    value: string
  ) => void;
}

function PersonCard({
  node,
  locale,
  hasError = false,
  firstInputRef,
  onFieldChange,
}: PersonCardProps) {
  const t = TREE_TRANSLATIONS[locale];
  const isSelf = node.id === "self";
  const filled = hasPersonAnyName(node);

  const generationTone =
    node.generation === 0
      ? "border-[#172B4D]/45 bg-white shadow-md ring-1 ring-[#172B4D]/10"
      : filled
        ? "border-[#2A6F4E]/45 bg-white shadow-sm"
        : "border-stone-200 bg-white shadow-xs";

  return (
    <fieldset
      className={`w-full rounded-2xl border p-3 transition-colors sm:p-3.5 md:w-56 md:shrink-0 lg:w-60 ${generationTone}`}
    >
      <legend className="flex items-center gap-1.5 rounded-full border border-stone-200 bg-[#F8F7F4] px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-[#172B4D]">
        <span
          className={`inline-block h-2 w-2 rounded-full ${
            filled ? "bg-[#2A6F4E]" : isSelf ? "bg-[#172B4D]" : "bg-stone-300"
          }`}
        />
        <span>{t.relations[node.relation]}</span>
        {filled && (
          <Check className="h-3 w-3 text-[#2A6F4E]" aria-hidden="true" />
        )}
      </legend>

      <div className="mt-1.5 space-y-2">
        <div>
          <label
            htmlFor={`${node.id}-first`}
            className="mb-1 block text-xs font-medium text-slate-700 md:mb-0.5 md:text-[11px]"
          >
            {t.fields.firstName}
          </label>
          <input
            ref={isSelf ? firstInputRef : undefined}
            id={`${node.id}-first`}
            name={`${node.id}-first`}
            type="text"
            autoComplete={isSelf ? "given-name" : "off"}
            enterKeyHint="next"
            value={node.firstName}
            aria-invalid={hasError ? "true" : undefined}
            aria-describedby={hasError ? "tree-validation-error" : undefined}
            onChange={(e) => onFieldChange(node.id, "firstName", e.target.value)}
            placeholder={t.fields.firstNamePlaceholder}
            className={`roots-input w-full rounded-lg border bg-white px-3 py-2 text-sm text-[#172B4D] placeholder-slate-400 focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#172B4D]/15 md:px-2.5 md:py-1.5 ${
              hasError ? "border-rose-500" : "border-stone-300"
            }`}
          />
        </div>

        <div>
          <label
            htmlFor={`${node.id}-last`}
            className="mb-1 block text-xs font-medium text-slate-700 md:mb-0.5 md:text-[11px]"
          >
            {t.fields.lastName}
          </label>
          <input
            id={`${node.id}-last`}
            name={`${node.id}-last`}
            type="text"
            autoComplete={isSelf ? "family-name" : "off"}
            enterKeyHint="next"
            value={node.lastName}
            onChange={(e) => onFieldChange(node.id, "lastName", e.target.value)}
            placeholder={t.fields.lastNamePlaceholder}
            className="roots-input w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-[#172B4D] placeholder-slate-400 focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#172B4D]/15 md:px-2.5 md:py-1.5"
          />
        </div>

        <div>
          <label
            htmlFor={`${node.id}-middle`}
            className="mb-1 block text-xs font-medium text-slate-500 md:mb-0.5 md:text-[11px]"
          >
            {t.fields.middleName}
          </label>
          <input
            id={`${node.id}-middle`}
            name={`${node.id}-middle`}
            type="text"
            autoComplete={isSelf ? "additional-name" : "off"}
            enterKeyHint="done"
            value={node.middleName}
            onChange={(e) =>
              onFieldChange(node.id, "middleName", e.target.value)
            }
            placeholder={t.fields.middleNamePlaceholder}
            className="roots-input w-full rounded-lg border border-stone-200 bg-[#FAF9F7] px-3 py-2 text-sm text-[#172B4D] placeholder-slate-400 focus:border-[#172B4D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#172B4D]/15 md:px-2.5 md:py-1.5"
          />
        </div>

        {/* Optional birthplace & birth year — unlocks historical border & local archive lookup */}
        <div className="grid grid-cols-[1fr_4.5rem] gap-1.5 pt-0.5">
          <div>
            <label
              htmlFor={`${node.id}-place`}
              className="mb-1 block text-xs font-medium text-slate-500 md:mb-0.5 md:text-[11px]"
            >
              {t.fields.birthPlace}
            </label>
            <input
              id={`${node.id}-place`}
              name={`${node.id}-place`}
              type="text"
              autoComplete="off"
              enterKeyHint="next"
              value={node.birthPlace ?? ""}
              onChange={(e) =>
                onFieldChange(node.id, "birthPlace", e.target.value)
              }
              placeholder={t.fields.birthPlacePlaceholder}
              className="roots-input w-full rounded-lg border border-stone-200 bg-[#FAF9F7] px-2.5 py-2 text-sm text-[#172B4D] placeholder-slate-400 focus:border-[#172B4D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#172B4D]/15 md:px-2 md:py-1.5"
            />
          </div>
          <div>
            <label
              htmlFor={`${node.id}-year`}
              className="mb-1 block text-xs font-medium text-slate-500 md:mb-0.5 md:text-[11px]"
            >
              {t.fields.birthYear}
            </label>
            <input
              id={`${node.id}-year`}
              name={`${node.id}-year`}
              type="text"
              inputMode="numeric"
              maxLength={4}
              autoComplete="off"
              enterKeyHint="done"
              value={node.birthYear ?? ""}
              onChange={(e) =>
                onFieldChange(
                  node.id,
                  "birthYear",
                  e.target.value.replace(/[^\d]/g, "").slice(0, 4)
                )
              }
              placeholder={t.fields.birthYearPlaceholder}
              className="roots-input w-full rounded-lg border border-stone-200 bg-[#FAF9F7] px-2 py-2 text-sm text-[#172B4D] placeholder-slate-400 focus:border-[#172B4D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#172B4D]/15 md:py-1.5"
            />
          </div>
        </div>
      </div>
    </fieldset>
  );
}

interface TreeBranchProps {
  nodeId: string;
  tree: FamilyTreeState;
  locale: Locale;
  hasSelfError: boolean;
  selfFirstInputRef: React.RefObject<HTMLInputElement | null>;
  onFieldChange: (
    nodeId: string,
    field: TreeEditableField,
    value: string
  ) => void;
  onAddParents: (nodeId: string) => void;
  onRemoveParents: (nodeId: string) => void;
}

function TreeBranch({
  nodeId,
  tree,
  locale,
  hasSelfError,
  selfFirstInputRef,
  onFieldChange,
  onAddParents,
  onRemoveParents,
}: TreeBranchProps) {
  const node = tree[nodeId];
  if (!node) return null;

  const t = TREE_TRANSLATIONS[locale];
  const motherId = `${nodeId}.m`;
  const fatherId = `${nodeId}.f`;
  const hasParentsExpanded = Boolean(tree[motherId] && tree[fatherId]);
  const canAddMore = node.generation < 3;

  return (
    <div className="flex w-full flex-col items-stretch md:w-auto md:items-center">
      <PersonCard
        node={node}
        locale={locale}
        hasError={nodeId === "self" && hasSelfError}
        firstInputRef={selfFirstInputRef}
        onFieldChange={onFieldChange}
      />

      {canAddMore && !hasParentsExpanded && (
        <div className="flex flex-col items-center">
          <div
            aria-hidden="true"
            className="h-4 w-px bg-stone-300 md:h-6"
          />
          <button
            type="button"
            aria-expanded="false"
            onClick={() => onAddParents(nodeId)}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#172B4D]/25 bg-white px-4 py-2.5 text-xs font-semibold text-[#172B4D] shadow-2xs transition hover:border-[#172B4D] hover:bg-[#172B4D]/5 md:w-auto md:rounded-full md:px-3.5 md:py-1.5"
          >
            <Plus className="h-3.5 w-3.5 text-[#B8873B]" aria-hidden="true" />
            <span>{t.tree.addParents}</span>
          </button>
        </div>
      )}

      {canAddMore && hasParentsExpanded && (
        <div className="flex flex-col items-stretch md:items-center">
          {/* Stem + collapse button */}
          <div className="relative flex h-6 items-center justify-start pl-2.5 md:h-7 md:w-full md:justify-center md:pl-0">
            <div
              aria-hidden="true"
              className="h-full w-0.5 bg-stone-300 md:w-px"
            />
            <button
              type="button"
              onClick={() => onRemoveParents(nodeId)}
              aria-label={`${t.tree.removeParents} (${t.relations[node.relation]})`}
              title={t.tree.removeParents}
              className="icon-hit-target ml-2 inline-flex items-center gap-1 rounded-full border border-stone-300 bg-white px-2 py-0.5 text-[11px] text-slate-500 shadow-2xs transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 md:absolute md:ml-0 md:h-5 md:w-5 md:justify-center md:p-0"
            >
              <X className="h-3 w-3" aria-hidden="true" />
              <span className="md:hidden">{t.tree.removeParents}</span>
            </button>
          </div>

          {/* Mobile: indented vertical roots trunk; Desktop: side-by-side binary fork */}
          <div className="ml-2.5 flex flex-col gap-3 border-l-2 border-stone-300 pl-3.5 pt-2 md:ml-0 md:flex-row md:items-start md:justify-center md:gap-0 md:border-l-0 md:pl-0 md:pt-0">
            <div className="relative flex flex-col items-stretch md:flex-1 md:items-center md:px-2 md:pt-6 lg:px-3">
              {/* Mobile horizontal twig */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-3.5 top-7 h-0.5 w-3.5 bg-stone-300 md:hidden"
              />
              {/* Desktop curved top-left fork */}
              <div
                aria-hidden="true"
                className="pointer-events-none hidden md:absolute md:top-0 md:left-1/2 md:right-0 md:block md:h-6 md:rounded-tl-xl md:border-t md:border-l md:border-stone-300"
              />
              <TreeBranch
                nodeId={motherId}
                tree={tree}
                locale={locale}
                hasSelfError={hasSelfError}
                selfFirstInputRef={selfFirstInputRef}
                onFieldChange={onFieldChange}
                onAddParents={onAddParents}
                onRemoveParents={onRemoveParents}
              />
            </div>

            <div className="relative flex flex-col items-stretch md:flex-1 md:items-center md:px-2 md:pt-6 lg:px-3">
              {/* Mobile horizontal twig */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-3.5 top-7 h-0.5 w-3.5 bg-stone-300 md:hidden"
              />
              {/* Desktop curved top-right fork */}
              <div
                aria-hidden="true"
                className="pointer-events-none hidden md:absolute md:top-0 md:left-0 md:right-1/2 md:block md:h-6 md:rounded-tr-xl md:border-t md:border-r md:border-stone-300"
              />
              <TreeBranch
                nodeId={fatherId}
                tree={tree}
                locale={locale}
                hasSelfError={hasSelfError}
                selfFirstInputRef={selfFirstInputRef}
                onFieldChange={onFieldChange}
                onAddParents={onAddParents}
                onRemoveParents={onRemoveParents}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function RootsTreeBuilder({
  locale,
  tree,
  onChange,
  onSubmitSearch,
}: RootsTreeBuilderProps) {
  const t = TREE_TRANSLATIONS[locale];
  const [validationError, setValidationError] = useState<string | null>(null);
  const selfFirstInputRef = useRef<HTMLInputElement | null>(null);

  const stats = useMemo(() => {
    const allNodes = Object.values(tree);
    const filledPeople = allNodes.filter(hasPersonAnyName);
    const maxGeneration = allNodes.reduce(
      (max, p) => Math.max(max, p.generation),
      0
    );
    return {
      filledCount: filledPeople.length,
      generationsExpanded: maxGeneration + 1,
    };
  }, [tree]);

  const handleFieldChange = (
    nodeId: string,
    field: TreeEditableField,
    value: string
  ) => {
    if (validationError) {
      setValidationError(null);
    }
    const existing = tree[nodeId];
    if (!existing) return;
    onChange({
      ...tree,
      [nodeId]: {
        ...existing,
        [field]: value,
      },
    });
  };

  const handleAddParents = (nodeId: string) => {
    const parentNode = tree[nodeId];
    onChange(addParentsToTree(tree, nodeId));
    trackEvent("tree_parents_added", {
      locale,
      generation: (parentNode?.generation ?? 0) + 1,
    });
    const motherInputId = `${nodeId}.m-first`;
    window.requestAnimationFrame(() => {
      const el = document.getElementById(motherInputId);
      if (el && window.matchMedia("(max-width: 767px)").matches) {
        const reduceMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;
        el.scrollIntoView({
          behavior: reduceMotion ? "auto" : "smooth",
          block: "center",
        });
      }
    });
  };

  const handleRemoveParents = (nodeId: string) => {
    onChange(removeParentsFromTree(tree, nodeId));
  };

  const handleFillExample = () => {
    setValidationError(null);
    onChange(createExampleTree(locale));
    trackEvent("tree_example_used", { locale });
  };

  const handleClear = () => {
    setValidationError(null);
    onChange(createInitialTree());
    trackEvent("tree_cleared", { locale });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (stats.filledCount === 0) {
      setValidationError(t.tree.validationEmpty);
      selfFirstInputRef.current?.focus();
      return;
    }
    setValidationError(null);
    onSubmitSearch();
  };

  return (
    <section className="rounded-2xl border border-stone-200/90 bg-white p-3 shadow-lg shadow-stone-900/5 sm:p-6">
      <form onSubmit={handleSubmit} noValidate className="space-y-4 sm:space-y-5">
        {/* Top helper bar */}
        <div className="flex flex-col gap-3 border-b border-stone-200 pb-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#172B4D] sm:text-sm">
              <Trees className="h-4 w-4 shrink-0 text-[#2A6F4E]" aria-hidden="true" />
              <span>
                {t.tree.filledSummary(
                  stats.filledCount,
                  stats.generationsExpanded
                )}
              </span>
            </div>
            <p className="text-xs text-slate-500">{t.tree.hintSub}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <LocalhostPrefillButton
              onPrefill={handleFillExample}
              label="Предзаполнить"
            />
            <button
              type="button"
              onClick={handleFillExample}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-[#172B4D] transition hover:border-[#B8873B] hover:bg-[#FDF8EE] sm:flex-none sm:py-1.5"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#B8873B]" aria-hidden="true" />
              <span>{t.tree.fillExample}</span>
            </button>

            {stats.filledCount >= 3 && (
              <button
                type="button"
                onClick={() => {
                  downloadTreeAsGedcom(tree);
                  trackEvent("gedcom_exported", {
                    locale,
                    peopleCount: stats.filledCount,
                    source: "tree_builder",
                  });
                }}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#2A6F4E]/35 bg-[#EEF7F2] px-3 py-2 text-xs font-semibold text-[#1E4F38] transition hover:bg-[#2A6F4E] hover:text-white sm:flex-none sm:py-1.5"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>GEDCOM (.ged)</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleClear}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-[#F8F7F4] px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-stone-300 hover:text-[#172B4D] sm:flex-none sm:py-1.5"
            >
              <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.tree.clearTree}</span>
            </button>
          </div>
        </div>

        {/* Downward roots tree canvas (vertical on mobile, wide scrollable tree on md+) */}
        <div className="relative rounded-xl border border-stone-200 bg-[#F8F7F4] p-3 sm:py-5 md:px-0">
          {stats.generationsExpanded >= 3 && (
            <p className="mb-3 hidden text-center text-[11px] font-medium text-slate-500 md:block">
              ← {t.tree.scrollHint} →
            </p>
          )}
          <div
            role="region"
            tabIndex={0}
            aria-label={t.hero.title}
            className="md:overflow-x-auto md:pb-2 focus-visible:outline-2 focus-visible:outline-[#172B4D]"
          >
            <div className="w-full md:mx-auto md:flex md:min-w-max md:justify-center md:px-4">
              <TreeBranch
                nodeId="self"
                tree={tree}
                locale={locale}
                hasSelfError={Boolean(validationError)}
                selfFirstInputRef={selfFirstInputRef}
                onFieldChange={handleFieldChange}
                onAddParents={handleAddParents}
                onRemoveParents={handleRemoveParents}
              />
            </div>
          </div>
        </div>

        {/* Validation feedback */}
        <div
          id="tree-validation-error"
          role="status"
          aria-live="polite"
          className={
            validationError
              ? "rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-center text-xs font-medium text-rose-800 sm:text-sm"
              : "sr-only"
          }
        >
          {validationError ?? ""}
        </div>

        {/* Sticky bottom Search CTA on mobile; inline centered on desktop */}
        <div className="safe-bottom-bar fixed inset-x-0 bottom-0 z-20 border-t border-stone-200 bg-[#F8F7F4]/95 pt-2.5 backdrop-blur-md md:static md:mx-auto md:max-w-md md:border-0 md:bg-transparent md:p-0 md:pt-1 md:backdrop-blur-none">
          <div className="mx-auto max-w-md space-y-1.5 text-center">
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-[#172B4D]/15 transition hover:bg-[#1E3A68] sm:text-base"
            >
              <Search className="h-5 w-5" aria-hidden="true" />
              <span>{t.tree.searchButton}</span>
            </button>
            <p className="hidden text-[11px] text-slate-500 md:block">
              {t.tree.privacyNote}
            </p>
          </div>
        </div>
      </form>
    </section>
  );
}
