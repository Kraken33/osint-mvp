"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Loader2,
  LockOpen,
  Mail,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import { LocalhostPrefillButton } from "@/components/LocalhostPrefillButton";
import { NativeDialog } from "@/components/NativeDialog";
import { trackEvent } from "@/lib/analytics/track";
import type {
  LavaCurrency,
  LavaPaymentMethod,
} from "@/lib/payments/lavaClient";
import type { Locale } from "@/lib/types";

interface ScanLimitDialogProps {
  open: boolean;
  locale: Locale;
  freeDailyLimit?: number;
  passDailyLimit?: number;
  passDurationDays?: number;
  passPriceEur?: number;
  lastScanId?: string;
  isSubmitting: boolean;
  checkoutError?: string | null;
  onClose: () => void;
  onConfirmPurchase: (
    email: string,
    currency: LavaCurrency,
    paymentMethod: LavaPaymentMethod | undefined
  ) => void;
}

export function ScanLimitDialog({
  open,
  locale,
  freeDailyLimit = 2,
  passDailyLimit = 20,
  passDurationDays = 7,
  passPriceEur = 5,
  lastScanId,
  isSubmitting,
  checkoutError,
  onClose,
  onConfirmPurchase,
}: ScanLimitDialogProps) {
  const titleId = useId();
  const emailId = useId();
  const emailErrorId = useId();
  const emailInputRef = useRef<HTMLInputElement | null>(null);

  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [currency, setCurrency] = useState<LavaCurrency>("EUR");
  const [paymentMethod, setPaymentMethod] = useState<LavaPaymentMethod>("CARD");

  const copy =
    locale === "ru"
      ? {
          badge: `ЛИМИТ БЕСПЛАТНЫХ ПРОВЕРОК (${freeDailyLimit} ИЗ ${freeDailyLimit})`,
          title: `Снимите лимит — проверяйте до ${passDailyLimit} родственников в день`,
          subtitle: `Бесплатные проверки на сегодня закончились. Если хотите проверить ещё несколько фамилий, веток или вариантов написания без заказа глубокого досье — подключите пакет проверок на ${passDurationDays} дней.`,
          freeLabel: `Бесплатно: ${freeDailyLimit} / день`,
          usedBadge: "Исчерпан",
          passLabel: `Пакет проверок: до ${passDailyLimit} / день`,
          passSub: `${passDurationDays} дней • €${passPriceEur} разово • без подписки`,
          bullets: [
            `До ${passDailyLimit} живых проверок в сутки в течение ${passDurationDays} дней (до ${passDailyLimit * passDurationDays} проверок)`,
            "Полная проверка любых фамилий и веток: карта границ 1918–1945 гг., варианты написания и открытые архивы",
            `Разовая оплата €${passPriceEur} без автопродления — глубокий поиск и письма потом можно открыть только для нужной ветки`,
          ],
          currencyHeading: "Способ и валюта оплаты",
          emailLabel: "Email для чека и подтверждения доступа",
          emailPlaceholder: "you@example.com",
          emailHint: "Нужен платёжной системе для отправки чека об оплате.",
          emailInvalid:
            "Введите корректный email для чека и активации пакета проверок.",
          cta: `Снять лимит на ${passDurationDays} дней — €${passPriceEur}`,
          processing: "Переходим на страницу оплаты...",
          guarantee:
            "Разовая оплата через Lava.top (карты ЕС/мира, МИР и СБП). Без подписок. После оплаты вы сразу вернётесь к проверке.",
          lastReportBtn: "Открыть мой последний отчёт",
          closeBtn: "Вернуться завтра",
          closeLabel: "Закрыть окно",
          termsPrefix: "Оплачивая, вы соглашаетесь с",
          termsLink: "Условиями",
          andWord: "и",
          refundLink: "Политикой возврата (14 дней)",
        }
      : locale === "uk"
        ? {
            badge: `ЛІМІТ БЕЗКОШТОВНИХ ПЕРЕВІРОК (${freeDailyLimit} ІЗ ${freeDailyLimit})`,
            title: `Зніміть ліміт — перевіряйте до ${passDailyLimit} родичів на день`,
            subtitle: `Безкоштовні перевірки на сьогодні вичерпано. Якщо хочете перевірити ще кілька прізвищ, гілок або варіантів написання без замовлення глибокого досьє — підключіть пакет перевірок на ${passDurationDays} днів.`,
            freeLabel: `Безкоштовно: ${freeDailyLimit} / день`,
            usedBadge: "Вичерпано",
            passLabel: `Пакет перевірок: до ${passDailyLimit} / день`,
            passSub: `${passDurationDays} днів • €${passPriceEur} разово • без підписки`,
            bullets: [
              `До ${passDailyLimit} живих перевірок на добу протягом ${passDurationDays} днів (до ${passDailyLimit * passDurationDays} перевірок)`,
              "Повна перевірка будь-яких прізвищ і гілок: мапа кордонів 1918–1945 рр., варіанти написання та відкриті архіви",
              `Разова оплата €${passPriceEur} без автоподовження — глибокий пошук і листи потім можна відкрити лише для потрібної гілки`,
            ],
            currencyHeading: "Спосіб і валюта оплати",
            emailLabel: "Email для чека та підтвердження доступу",
            emailPlaceholder: "you@example.com",
            emailHint: "Потрібен платіжній системі для надсилання чека.",
            emailInvalid:
              "Введіть коректний email для чека та активації пакета перевірок.",
            cta: `Зняти ліміт на ${passDurationDays} днів — €${passPriceEur}`,
            processing: "Переходимо на сторінку оплати...",
            guarantee:
              "Разова оплата через Lava.top (картки ЄС/світу, Apple Pay, PayPal). Без підписок. Після оплати ви одразу повернетеся до перевірки.",
            lastReportBtn: "Відкрити мій останній звіт",
            closeBtn: "Повернутися завтра",
            closeLabel: "Закрити вікно",
            termsPrefix: "Оплачуючи, ви погоджуєтеся з",
            termsLink: "Умовами",
            andWord: "та",
            refundLink: "Політикою повернення (14 днів)",
          }
        : {
            badge: `FREE DAILY LIMIT REACHED (${freeDailyLimit} OF ${freeDailyLimit})`,
            title: `Unlock up to ${passDailyLimit} ancestor scans per day`,
            subtitle: `You've used today's free live scans. Want to check more surnames, branches, or spelling variants without ordering a full deep dossier yet? Grab a ${passDurationDays}-day Scan Pass.`,
            freeLabel: `Free plan: ${freeDailyLimit} / day`,
            usedBadge: "Reached",
            passLabel: `7-Day Scan Pass: up to ${passDailyLimit} / day`,
            passSub: `${passDurationDays} days • €${passPriceEur} one-time • No subscription`,
            bullets: [
              `Up to ${passDailyLimit} live scans per day for ${passDurationDays} days (up to ${passDailyLimit * passDurationDays} total checks)`,
              "Check multiple surnames & branches with the 1918–1945 border map, spelling variants, and open archives",
              `One-time €${passPriceEur} payment, no auto-renewal — optionally unlock Deep Archive or Full Dossier later only for your best branch`,
            ],
            currencyHeading: "Payment currency & method",
            emailLabel: "Email for receipt & access confirmation",
            emailPlaceholder: "you@example.com",
            emailHint: "Required by the payment provider to send your receipt.",
            emailInvalid:
              "Please enter a valid email address for your receipt.",
            cta: `Unlock ${passDailyLimit} Scans/Day (${passDurationDays} Days) — €${passPriceEur}`,
            processing: "Redirecting to secure checkout...",
            guarantee:
              "One-time payment via Lava.top (EU/intl cards, Apple Pay, PayPal, MIR & SBP). No subscriptions. You'll return straight to your search right after payment.",
            lastReportBtn: "Open my last report",
            closeBtn: "Come back tomorrow",
            closeLabel: "Close dialog",
            termsPrefix: "By paying, you agree to the",
            termsLink: "Terms",
            andWord: "and",
            refundLink: "14-day Refund Policy",
          };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setEmailError(copy.emailInvalid);
      trackEvent("checkout_validation_failed", {
        locale,
        tier: "scan_pass",
        field: "email",
      });
      emailInputRef.current?.focus();
      return;
    }
    setEmailError(null);

    const resolvedPaymentMethod: LavaPaymentMethod | undefined =
      currency === "EUR"
        ? paymentMethod === "APPLE_PAY" || paymentMethod === "PAYPAL"
          ? paymentMethod
          : "CARD"
        : currency === "RUB"
          ? paymentMethod === "SBP"
            ? "SBP"
            : undefined
          : "CARD";

    onConfirmPurchase(trimmedEmail, currency, resolvedPaymentMethod);
  };

  return (
    <NativeDialog
      open={open}
      onClose={onClose}
      ariaLabelledBy={titleId}
      maxWidthClass="max-w-xl"
    >
      <div className="p-5 pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] sm:p-6">
        <div
          aria-hidden="true"
          className="mx-auto mb-3.5 h-1 w-10 rounded-full bg-stone-300 sm:hidden"
        />

        {/* Header */}
        <div className="mb-3 flex items-start justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B8873B]/40 bg-[#FDF8EE] px-3 py-1 text-[11px] font-bold tracking-wider text-[#8A6120]">
            <Zap className="h-3.5 w-3.5 text-[#B8873B]" aria-hidden="true" />
            {copy.badge}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.closeLabel}
            className="icon-hit-target rounded-lg p-1.5 text-slate-400 transition hover:bg-stone-100 hover:text-[#172B4D]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <h1
          id={titleId}
          className="text-xl font-extrabold leading-snug text-[#172B4D] sm:text-2xl"
        >
          {copy.title}
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
          {copy.subtitle}
        </p>

        {/* Visual Usage Bar + Free vs 7-Day Pass Comparison */}
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          <div className="rounded-xl border border-stone-200 bg-stone-50/90 p-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-600">
                {copy.freeLabel}
              </span>
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                {copy.usedBadge}
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-stone-200">
              <div className="h-full w-full rounded-full bg-amber-500" />
            </div>
          </div>

          <div className="rounded-xl border-2 border-[#172B4D] bg-gradient-to-br from-[#FDF8EE] via-white to-[#EEF7F2] p-3 shadow-xs">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1 font-extrabold text-[#172B4D]">
                <Sparkles
                  className="h-3.5 w-3.5 text-[#B8873B]"
                  aria-hidden="true"
                />
                {copy.passLabel}
              </span>
              <span className="rounded-full bg-[#172B4D] px-2 py-0.5 text-[10px] font-bold text-white">
                €{passPriceEur}
              </span>
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-[#1E4F38]">
              <CalendarClock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{copy.passSub}</span>
            </div>
          </div>
        </div>

        {/* Value Bullets */}
        <ul className="mt-3.5 space-y-1.5 rounded-xl border border-stone-200 bg-[#F8F7F4]/80 p-3.5">
          {copy.bullets.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2 text-xs leading-snug text-slate-700"
            >
              <CheckCircle2
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2A6F4E]"
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        {/* Inline Lava.top Checkout Form */}
        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3">
          {/* Currency & Payment Method */}
          <div className="rounded-xl border border-stone-200 bg-[#F8F7F4] p-3.5">
            <div className="text-xs font-semibold text-[#172B4D]">
              {copy.currencyHeading}
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(
                [
                  {
                    code: "EUR",
                    label: "EUR (€)",
                    sub:
                      locale === "ru"
                        ? "Карты ЕС / мира"
                        : locale === "uk"
                          ? "Картки ЄС / світу"
                          : "EU / Intl Cards",
                  },
                  {
                    code: "RUB",
                    label: "RUB (₽)",
                    sub:
                      locale === "ru"
                        ? "Карты РФ / СБП"
                        : locale === "uk"
                          ? "Картки РФ / СБП"
                          : "MIR / SBP",
                  },
                  {
                    code: "USD",
                    label: "USD ($)",
                    sub: "Visa / Mastercard",
                  },
                ] as const
              ).map((opt) => {
                const active = currency === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setCurrency(opt.code);
                      trackEvent("checkout_currency_changed", {
                        locale,
                        currency: opt.code,
                        source: "scan_limit_dialog",
                      });
                      if (opt.code === "EUR") {
                        setPaymentMethod((prev) =>
                          prev === "APPLE_PAY" || prev === "PAYPAL"
                            ? prev
                            : "CARD"
                        );
                      } else if (opt.code === "RUB") {
                        setPaymentMethod((prev) =>
                          prev === "SBP" ? "SBP" : "CARD"
                        );
                      } else {
                        setPaymentMethod("CARD");
                      }
                    }}
                    className={`rounded-lg border px-2.5 py-2 text-left transition ${
                      active
                        ? "border-[#172B4D] bg-white shadow-xs ring-1 ring-[#172B4D]/15"
                        : "border-stone-200 bg-white/70 hover:border-stone-300"
                    }`}
                  >
                    <div className="text-xs font-bold text-[#172B4D]">
                      {opt.label}
                    </div>
                    <div className="truncate text-[10px] text-slate-500">
                      {opt.sub}
                    </div>
                  </button>
                );
              })}
            </div>

            {currency === "EUR" && (
              <div className="mt-2.5 border-t border-stone-200/80 pt-2.5">
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      {
                        id: "CARD",
                        label:
                          locale === "ru"
                            ? "Карта"
                            : locale === "uk"
                              ? "Картка"
                              : "Card",
                        sub: "Visa / MC",
                      },
                      {
                        id: "APPLE_PAY",
                        label: "Apple Pay",
                        sub: "Safari / iOS",
                      },
                      {
                        id: "PAYPAL",
                        label: "PayPal",
                        sub:
                          locale === "ru"
                            ? "Кошелёк"
                            : locale === "uk"
                              ? "Гаманець"
                              : "Wallet",
                      },
                    ] as const
                  ).map((m) => {
                    const active = paymentMethod === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setPaymentMethod(m.id);
                          trackEvent("checkout_method_changed", {
                            locale,
                            currency,
                            method: m.id,
                            source: "scan_limit_dialog",
                          });
                        }}
                        className={`rounded-lg border px-2.5 py-1.5 text-left transition ${
                          active
                            ? "border-[#172B4D] bg-white shadow-xs ring-1 ring-[#172B4D]/15"
                            : "border-stone-200 bg-white/70 hover:border-stone-300"
                        }`}
                      >
                        <div className="text-xs font-bold text-[#172B4D]">
                          {m.label}
                        </div>
                        <div className="truncate text-[10px] text-slate-500">
                          {m.sub}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {currency === "RUB" && (
              <div className="mt-2.5 border-t border-stone-200/80 pt-2.5">
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      {
                        id: "CARD",
                        label:
                          locale === "ru"
                            ? "Карта РФ"
                            : locale === "uk"
                              ? "Картка РФ"
                              : "RU Card",
                        sub: "МИР / Visa / MC",
                      },
                      {
                        id: "SBP",
                        label: locale === "en" ? "SBP (Fast Pay)" : "СБП",
                        sub:
                          locale === "en"
                            ? "QR / Bank App"
                            : "По QR / приложению",
                      },
                    ] as const
                  ).map((m) => {
                    const active = paymentMethod === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setPaymentMethod(m.id);
                          trackEvent("checkout_method_changed", {
                            locale,
                            currency,
                            method: m.id,
                            source: "scan_limit_dialog",
                          });
                        }}
                        className={`rounded-lg border px-2.5 py-1.5 text-left transition ${
                          active
                            ? "border-[#172B4D] bg-white shadow-xs ring-1 ring-[#172B4D]/15"
                            : "border-stone-200 bg-white/70 hover:border-stone-300"
                        }`}
                      >
                        <div className="text-xs font-bold text-[#172B4D]">
                          {m.label}
                        </div>
                        <div className="truncate text-[10px] text-slate-500">
                          {m.sub}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Email input */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor={emailId}
                className="flex items-center gap-1.5 text-xs font-semibold text-[#172B4D]"
              >
                <Mail className="h-3.5 w-3.5 text-[#B8873B]" aria-hidden="true" />
                <span>{copy.emailLabel}</span>
              </label>
              <LocalhostPrefillButton
                onPrefill={() => {
                  setEmail("test@rootsradar.cc");
                  setEmailError(null);
                }}
              />
            </div>
            <input
              ref={emailInputRef}
              id={emailId}
              type="email"
              autoFocus
              autoComplete="email"
              inputMode="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (emailError) setEmailError(null);
              }}
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? emailErrorId : undefined}
              placeholder={copy.emailPlaceholder}
              className="roots-input mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-[#172B4D] placeholder-slate-400 focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#172B4D]/15"
            />
            {emailError ? (
              <p
                id={emailErrorId}
                role="alert"
                className="mt-1 text-xs font-medium text-rose-700"
              >
                {emailError}
              </p>
            ) : (
              <p className="mt-1 text-[11px] text-slate-500">{copy.emailHint}</p>
            )}
          </div>

          {checkoutError && (
            <p
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
            >
              {checkoutError}
            </p>
          )}

          {/* Primary Pay CTA */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#172B4D] px-5 py-3 text-sm font-bold text-white shadow-md shadow-[#172B4D]/20 transition hover:bg-[#1E3A68] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>{copy.processing}</span>
              </>
            ) : (
              <>
                <LockOpen className="h-4 w-4 text-[#E4B865]" aria-hidden="true" />
                <span>{copy.cta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>

          <p className="flex items-start gap-1.5 text-[11px] leading-snug text-slate-500">
            <ShieldCheck
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2A6F4E]"
              aria-hidden="true"
            />
            <span>
              {copy.guarantee} {copy.termsPrefix}{" "}
              <Link
                href="/terms"
                target="_blank"
                className="underline hover:text-[#172B4D]"
              >
                {copy.termsLink}
              </Link>{" "}
              {copy.andWord}{" "}
              <Link
                href="/refund"
                target="_blank"
                className="underline hover:text-[#172B4D]"
              >
                {copy.refundLink}
              </Link>
              .
            </span>
          </p>
        </form>

        {/* Honest Escape Hatches */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 pt-3.5">
          {lastScanId ? (
            <Link
              href={`/report/${encodeURIComponent(lastScanId)}`}
              onClick={onClose}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#172B4D] underline-offset-2 hover:underline"
            >
              <span>{copy.lastReportBtn}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-500 transition hover:bg-stone-100 hover:text-[#172B4D]"
          >
            {copy.closeBtn}
          </button>
        </div>
      </div>
    </NativeDialog>
  );
}
