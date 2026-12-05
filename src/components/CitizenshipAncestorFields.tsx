"use client";

import { useId, type RefObject } from "react";
import type { CitizenshipAncestorDraft } from "@/lib/tree/citizenshipAncestors";
import type { Locale } from "@/lib/types";

interface CitizenshipAncestorFieldsProps {
  locale: Locale;
  draft: CitizenshipAncestorDraft;
  onChange: (next: CitizenshipAncestorDraft) => void;
  hasError?: boolean;
  lastNameInputRef?: RefObject<HTMLInputElement | null>;
}

export function CitizenshipAncestorFields({
  locale,
  draft,
  onChange,
  hasError = false,
  lastNameInputRef,
}: CitizenshipAncestorFieldsProps) {
  const uid = useId();
  const optionalTag =
    locale === "ru"
      ? "необязательно"
      : locale === "uk"
        ? "необов'язково"
        : "optional";

  const update = (patch: Partial<CitizenshipAncestorDraft>) => {
    onChange({ ...draft, ...patch });
  };

  return (
    <div className="space-y-4">

      {/* Surname + First name */}
      <div className="grid gap-3.5 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`${uid}-lastName`}
            className="mb-1.5 flex flex-wrap items-baseline gap-1.5 text-xs font-bold text-[#172B4D] sm:text-sm"
          >
            <span>
              {locale === "ru"
                ? "Фамилия (для женщин — девичья)"
                : locale === "uk"
                  ? "Прізвище (для жінок — дівоче)"
                  : "Surname (maiden name for women)"}
            </span>
          </label>
          <input
            ref={lastNameInputRef}
            id={`${uid}-lastName`}
            name="lastName"
            type="text"
            autoComplete="off"
            enterKeyHint="next"
            value={draft.lastName}
            aria-invalid={hasError ? "true" : undefined}
            aria-describedby={`${uid}-lastName-hint`}
            onChange={(e) => update({ lastName: e.target.value })}
            placeholder={
              locale === "ru"
                ? "напр. Ковальская, Шнайдер"
                : locale === "uk"
                  ? "напр. Ковальська, Шнайдер"
                  : "e.g. Kowalska, Schneider"
            }
            className={`roots-input min-h-12 w-full rounded-xl border bg-white px-3.5 py-2.5 text-base text-[#172B4D] placeholder-slate-400 focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#172B4D]/15 ${
              hasError ? "border-rose-500" : "border-stone-300"
            }`}
          />
          <p
            id={`${uid}-lastName-hint`}
            className="mt-1 text-[11px] leading-snug text-slate-500"
          >
            {locale === "ru"
              ? "Кириллицей или латиницей — архивные варианты подберём сами"
              : locale === "uk"
                ? "Кирилицею або латиницею — архівні варіанти підберемо самі"
                : "Cyrillic or Latin — we generate archival spellings automatically"}
          </p>
        </div>

        <div>
          <label
            htmlFor={`${uid}-firstName`}
            className="mb-1.5 flex flex-wrap items-baseline gap-1.5 text-xs font-bold text-[#172B4D] sm:text-sm"
          >
            <span>
              {locale === "ru" ? "Имя" : locale === "uk" ? "Ім'я" : "First name"}
            </span>
            <span className="text-[11px] font-normal text-slate-400">
              ({optionalTag})
            </span>
          </label>
          <input
            id={`${uid}-firstName`}
            name="firstName"
            type="text"
            autoComplete="off"
            enterKeyHint="next"
            value={draft.firstName}
            onChange={(e) => update({ firstName: e.target.value })}
            placeholder={
              locale === "ru"
                ? "напр. Мария, Иван"
                : locale === "uk"
                  ? "напр. Марія, Іван"
                  : "e.g. Maria, Ivan"
            }
            className="roots-input min-h-12 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-base text-[#172B4D] placeholder-slate-400 focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#172B4D]/15"
          />
        </div>
      </div>

      {/* Patronymic */}
      <div>
        <label
          htmlFor={`${uid}-middleName`}
          className="mb-1.5 flex flex-wrap items-baseline gap-1.5 text-xs font-bold text-[#172B4D] sm:text-sm"
        >
          <span>
            {locale === "ru"
              ? "Отчество"
              : locale === "uk"
                ? "По батькові"
                : "Patronymic / middle name"}
          </span>
          <span className="text-[11px] font-normal text-slate-400">
            ({optionalTag})
          </span>
        </label>
        <input
          id={`${uid}-middleName`}
          name="middleName"
          type="text"
          autoComplete="off"
          enterKeyHint="next"
          value={draft.middleName}
          onChange={(e) => update({ middleName: e.target.value })}
          placeholder={
            locale === "ru"
              ? "напр. Яновна, Карлович, Степанович"
              : locale === "uk"
                ? "напр. Янівна, Карлович, Степанович"
                : "e.g. Janovna, Karlovich"
          }
          className="roots-input min-h-12 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-base text-[#172B4D] placeholder-slate-400 focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#172B4D]/15"
        />
      </div>

      {/* Birthplace & Year */}
      <div className="space-y-2.5 rounded-xl border border-stone-200 bg-[#FAF9F6] p-3.5 sm:p-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_8.5rem]">
          <div>
            <label
              htmlFor={`${uid}-birthPlace`}
              className="mb-1.5 flex flex-wrap items-baseline gap-1.5 text-xs font-bold text-[#172B4D] sm:text-sm"
            >
              <span>
                {locale === "ru"
                  ? "Город, село или область рождения"
                  : locale === "uk"
                    ? "Місто, село або область народження"
                    : "Town, village, or region of birth"}
              </span>
              <span className="text-[11px] font-normal text-slate-400">
                ({optionalTag})
              </span>
            </label>
            <input
              id={`${uid}-birthPlace`}
              name="birthPlace"
              type="text"
              autoComplete="off"
              enterKeyHint="next"
              value={draft.birthPlace}
              onChange={(e) => update({ birthPlace: e.target.value })}
              placeholder={
                locale === "ru"
                  ? "напр. Львов, Черновцы, Энгельс"
                  : locale === "uk"
                    ? "напр. Львів, Чернівці, Енгельс"
                    : "e.g. Lviv, Chernivtsi, Engels"
              }
              className="roots-input min-h-12 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-base text-[#172B4D] placeholder-slate-400 focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#172B4D]/15"
            />
          </div>

          <div>
            <label
              htmlFor={`${uid}-birthYear`}
              className="mb-1.5 flex flex-wrap items-baseline gap-1.5 text-xs font-bold text-[#172B4D] sm:text-sm"
            >
              <span>
                {locale === "ru"
                  ? "Год рождения"
                  : locale === "uk"
                    ? "Рік народження"
                    : "Birth year"}
              </span>
              <span className="text-[11px] font-normal text-slate-400">
                ({optionalTag})
              </span>
            </label>
            <input
              id={`${uid}-birthYear`}
              name="birthYear"
              type="text"
              inputMode="numeric"
              maxLength={4}
              autoComplete="off"
              enterKeyHint="done"
              value={draft.birthYear}
              onChange={(e) =>
                update({
                  birthYear: e.target.value.replace(/[^0-9]/g, "").slice(0, 4),
                })
              }
              placeholder="1932"
              className="roots-input min-h-12 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-base text-[#172B4D] placeholder-slate-400 focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#172B4D]/15"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
