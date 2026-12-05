"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Plus,
  Search,
  Trash2,
  UserPlus,
} from "lucide-react";
import { CitizenshipAncestorFields } from "@/components/CitizenshipAncestorFields";
import { Header } from "@/components/Header";
import { LocalhostPrefillButton } from "@/components/LocalhostPrefillButton";
import { useLocale } from "@/components/LocaleProvider";
import { ScanSessionRunner } from "@/components/ScanSessionRunner";
import { SiteFooter } from "@/components/SiteFooter";
import { TREE_TRANSLATIONS } from "@/lib/i18n/treeTranslations";
import { ROUTES } from "@/lib/routes";
import {
  buildCitizenshipPayloadTree,
  CITIZENSHIP_MULTI_STORAGE_KEY,
  CITIZENSHIP_SINGLE_STORAGE_KEY,
  createCitizenshipExampleDrafts,
  createEmptyAncestorDraft,
  hasAncestorDraftData,
  type CitizenshipAncestorDraft,
} from "@/lib/tree/citizenshipAncestors";

const MAX_ANCESTORS = 12;

export function CitizenshipCheckView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale } = useLocale();
  const firstLastNameRef = useRef<HTMLInputElement | null>(null);
  const autoScanTriggeredRef = useRef(false);

  const isDemo = searchParams.get("demo") === "1";
  const hasUrlPrefill = Boolean(
    searchParams.get("surname") ||
      searchParams.get("firstName") ||
      searchParams.get("middleName") ||
      searchParams.get("place") ||
      searchParams.get("year")
  );

  const [drafts, setDrafts] = useState<CitizenshipAncestorDraft[]>(() => {
    const surname = searchParams.get("surname") ?? "";
    const firstName = searchParams.get("firstName") ?? "";
    const middleName = searchParams.get("middleName") ?? "";
    const place = searchParams.get("place") ?? "";
    const year = searchParams.get("year") ?? "";

    if (surname || firstName || middleName || place || year) {
      return [
        {
          id: "person-1",
          lastName: surname,
          firstName,
          middleName,
          birthPlace: place,
          birthYear: year,
        },
      ];
    }
    return [createEmptyAncestorDraft(1)];
  });

  const [formError, setFormError] = useState<string | null>(null);

  // Hydrate saved drafts from localStorage when no URL prefill is present
  useEffect(() => {
    if (hasUrlPrefill) return;
    let cancelled = false;
    const raf = window.requestAnimationFrame(() => {
      if (cancelled) return;
      try {
        const savedMulti = window.localStorage.getItem(
          CITIZENSHIP_MULTI_STORAGE_KEY
        );
        if (savedMulti) {
          const parsed = JSON.parse(savedMulti) as CitizenshipAncestorDraft[];
          if (Array.isArray(parsed)) {
            const nonEmpty = parsed
              .filter(hasAncestorDraftData)
              .slice(0, MAX_ANCESTORS);
            if (nonEmpty.length > 0) {
              setDrafts(nonEmpty);
              return;
            }
          }
        }
        const savedSingle = window.localStorage.getItem(
          CITIZENSHIP_SINGLE_STORAGE_KEY
        );
        if (savedSingle) {
          const parsed = JSON.parse(savedSingle) as CitizenshipAncestorDraft;
          if (parsed && typeof parsed === "object" && hasAncestorDraftData(parsed)) {
            setDrafts([{ ...createEmptyAncestorDraft(1), ...parsed }]);
          }
        }
      } catch {
        // Ignore storage errors
      }
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
    };
  }, [hasUrlPrefill]);

  const persistDrafts = (next: CitizenshipAncestorDraft[]) => {
    setDrafts(next);
    if (formError) setFormError(null);
    try {
      const filled = next.filter(hasAncestorDraftData);
      if (filled.length > 0) {
        window.localStorage.setItem(
          CITIZENSHIP_MULTI_STORAGE_KEY,
          JSON.stringify(filled)
        );
      } else {
        window.localStorage.removeItem(CITIZENSHIP_MULTI_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  };

  const handleUpdateItem = (idx: number, updated: CitizenshipAncestorDraft) => {
    const next = drafts.map((d, i) => (i === idx ? updated : d));
    persistDrafts(next);
  };

  const handleAddPerson = () => {
    if (drafts.length >= MAX_ANCESTORS) return;
    const uniqueId = `person-${Date.now()}-${drafts.length + 1}`;
    persistDrafts([
      ...drafts,
      createEmptyAncestorDraft(drafts.length + 1, uniqueId),
    ]);
  };

  const handleRemovePerson = (idx: number) => {
    if (drafts.length <= 1) return;
    persistDrafts(drafts.filter((_, i) => i !== idx));
  };

  const handleFillSingleExample = () => {
    persistDrafts([createCitizenshipExampleDrafts()[0]]);
  };

  const handleFillMultiExample = () => {
    persistDrafts(createCitizenshipExampleDrafts());
  };

  const filledCount = drafts.filter(hasAncestorDraftData).length;
  const activeEntryMode = filledCount > 1 ? "wizard" : "quick";
  const disclaimer = TREE_TRANSLATIONS[locale].disclaimer;

  return (
    <div className="flex min-h-dvh flex-col">
      <Header locale={locale} />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-3 py-6 sm:space-y-8 sm:px-6 sm:py-10">
        <ScanSessionRunner
          entryMode={activeEntryMode}
          returnRoute={ROUTES.check}
          initialDemo={isDemo}
          onResetInput={() => {
            const fresh = [createEmptyAncestorDraft(1)];
            setDrafts(fresh);
            try {
              window.localStorage.removeItem(CITIZENSHIP_MULTI_STORAGE_KEY);
              window.localStorage.removeItem(CITIZENSHIP_SINGLE_STORAGE_KEY);
            } catch {
              // Ignore
            }
            if (isDemo) {
              router.replace(ROUTES.check);
            }
          }}
      renderInput={({ startScan, loadDemo }) => {
        if (
          hasUrlPrefill &&
          searchParams.get("autostart") === "1" &&
          !autoScanTriggeredRef.current &&
          drafts.some(hasAncestorDraftData)
        ) {
          autoScanTriggeredRef.current = true;
          const payload = buildCitizenshipPayloadTree(drafts);
          queueMicrotask(() => startScan(payload, "quick"));
        }

        const handleSubmit = (e: React.FormEvent) => {
          e.preventDefault();
          const filled = drafts.filter(hasAncestorDraftData);
          if (filled.length === 0) {
            setFormError(
              locale === "ru"
                ? "Введите хотя бы фамилию, имя или город рождения, чтобы запустить проверку."
                : locale === "uk"
                  ? "Введіть хоча б прізвище, ім'я або місто народження, щоб запустити перевірку."
                  : "Enter at least a surname, first name, or birthplace to run the check."
            );
            firstLastNameRef.current?.focus();
            return;
          }
          setFormError(null);
          const payload = buildCitizenshipPayloadTree(filled);
          startScan(payload, filled.length > 1 ? "wizard" : "quick");
        };

        return (
          <section className="mx-auto max-w-2xl space-y-5">
            {/* Top utility row */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link
                href={ROUTES.home}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-[#172B4D]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {locale === "ru"
                    ? "О программах ВНЖ и гражданства"
                    : locale === "uk"
                      ? "Про програми ПМП і громадянства"
                      : "About citizenship programs"}
                </span>
              </Link>

              <div className="flex flex-wrap items-center gap-1.5">
                <LocalhostPrefillButton
                  onPrefill={handleFillSingleExample}
                  label="Предзаполнить (1)"
                />
                <LocalhostPrefillButton
                  onPrefill={handleFillMultiExample}
                  label="Предзаполнить (3)"
                />
              </div>
            </div>

            {/* Heading */}
            <div className="space-y-1.5">
              <h1 className="text-xl font-extrabold tracking-tight text-[#172B4D] sm:text-2xl">
                {locale === "ru"
                  ? "Введите данные предка для проверки ВНЖ и гражданства"
                  : locale === "uk"
                    ? "Введіть дані предка для перевірки ПМП і громадянства"
                    : "Enter an ancestor to check citizenship & residency eligibility"}
              </h1>
              <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
                {locale === "ru"
                  ? "Заполните только то, что помните (достаточно фамилии или города до 1945 г.). Если хотите проверить сразу несколько веток — просто добавьте ещё предков ниже."
                  : locale === "uk"
                    ? "Заповніть лише те, що пам'ятаєте (достатньо прізвища або міста до 1945 р.). Якщо хочете перевірити кількох родичів — додайте ще предків нижче."
                    : "Fill in whatever you remember (a surname or pre-1945 birthplace is enough). Add more ancestors below anytime to scan multiple family lines at once."}
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* Ancestor cards (starts with 1, grows dynamically) */}
              <div className="space-y-4">
                {drafts.map((draft, idx) => (
                  <article
                    key={draft.id}
                    className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-md shadow-stone-900/5 sm:p-7"
                  >
                    {drafts.length > 1 && (
                      <div className="flex items-center justify-between gap-2 border-b border-stone-100 pb-3">
                        <h2 className="text-sm font-extrabold text-[#172B4D] sm:text-base">
                          {locale === "ru"
                            ? `Предок ${idx + 1}`
                            : locale === "uk"
                              ? `Предок ${idx + 1}`
                              : `Ancestor ${idx + 1}`}
                        </h2>
                        <button
                          type="button"
                          onClick={() => handleRemovePerson(idx)}
                          className="inline-flex min-h-8 items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-500 transition hover:bg-rose-50 hover:text-rose-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {locale === "ru"
                              ? "Удалить"
                              : locale === "uk"
                                ? "Видалити"
                                : "Remove"}
                          </span>
                        </button>
                      </div>
                    )}

                    <CitizenshipAncestorFields
                      locale={locale}
                      draft={draft}
                      onChange={(updated) => handleUpdateItem(idx, updated)}
                      hasError={Boolean(formError) && idx === 0}
                      lastNameInputRef={idx === 0 ? firstLastNameRef : undefined}
                    />
                  </article>
                ))}
              </div>

              {/* Prominent "Add another ancestor" CTA */}
              {drafts.length < MAX_ANCESTORS && (
                <button
                  type="button"
                  onClick={handleAddPerson}
                  className="group flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border-2 border-[#2A6F4E]/45 bg-[#EEF7F2]/80 px-5 py-3.5 text-left transition hover:border-[#2A6F4E] hover:bg-[#EEF7F2] focus-visible:outline-2 focus-visible:outline-[#172B4D]"
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#2A6F4E] text-white shadow-xs transition group-hover:scale-105">
                      <UserPlus className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <span className="block text-sm font-extrabold text-[#172B4D]">
                        {locale === "ru"
                          ? "Добавить ещё одного предка"
                          : locale === "uk"
                            ? "Додати ще одного предка"
                            : "Add another ancestor"}
                      </span>
                      <span className="block text-[11px] leading-snug text-[#1E4F38]/85">
                        {locale === "ru"
                          ? "Проверим всех сразу и найдём самую сильную страну"
                          : locale === "uk"
                            ? "Перевіримо всіх одразу й знайдемо найсильніший напрямок"
                            : "Scan multiple relatives at once to find your strongest country"}
                      </span>
                    </div>
                  </div>
                  <Plus
                    className="h-5 w-5 shrink-0 text-[#2A6F4E]"
                    aria-hidden="true"
                  />
                </button>
              )}

              {formError && (
                <p
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
                >
                  {formError}
                </p>
              )}

              {/* Primary submit CTA */}
              <div className="sticky bottom-3 z-10 rounded-2xl border border-stone-200 bg-white/95 p-3 shadow-lg backdrop-blur-sm sm:static sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none">
                <button
                  type="submit"
                  className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-[#172B4D]/15 transition hover:bg-[#1E3A68] sm:text-base"
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {filledCount > 1
                      ? locale === "ru"
                        ? `Запустить бесплатную проверку (${filledCount} чел.)`
                        : locale === "uk"
                          ? `Запустити безкоштовну перевірку (${filledCount} осіб)`
                          : `Run Free Check (${filledCount} people)`
                      : locale === "ru"
                        ? "Запустить бесплатную проверку"
                        : locale === "uk"
                          ? "Запустити безкоштовну перевірку"
                          : "Run Free Check"}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </form>

            {/* Demo link + compact trust strip */}
            <div className="space-y-3 pt-1 text-center">
              <button
                type="button"
                onClick={loadDemo}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8A6120] underline-offset-2 transition hover:text-[#172B4D] hover:underline"
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {locale === "ru"
                    ? "Посмотреть пример отчёта (Львов · Черновцы · Энгельс)"
                    : locale === "uk"
                      ? "Переглянути приклад звіту (Львів · Чернівці · Енгельс)"
                      : "View sample report (Lviv · Chernivtsi · Engels)"}
                </span>
              </button>

              <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] text-slate-500">
                {[
                  locale === "ru"
                    ? "Бесплатно и без карты"
                    : locale === "uk"
                      ? "Безкоштовно і без картки"
                      : "Free, no card required",
                  locale === "ru"
                    ? "Без построения дерева"
                    : locale === "uk"
                      ? "Без побудови дерева"
                      : "No tree required",
                  locale === "ru"
                    ? "Границы 1918–1945 и открытые архивы"
                    : locale === "uk"
                      ? "Кордони 1918–1945 і відкриті архіви"
                      : "1918–1945 borders & open archives",
                ].map((item) => (
                  <li key={item} className="inline-flex items-center gap-1">
                    <CheckCircle2
                      className="h-3.5 w-3.5 text-[#2A6F4E]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        );
      }}
        />
      </main>
      <SiteFooter locale={locale} disclaimer={disclaimer} />
    </div>
  );
}
