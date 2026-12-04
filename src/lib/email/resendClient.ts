import { reportApiFailure } from "@/lib/monitoring/errorTracker";
import type { PaidReportTier } from "@/lib/tree/treeTypes";
import type { Locale } from "@/lib/types";

const RESEND_API_URL = "https://api.resend.com/emails";
const DEFAULT_FROM = "Roots Radar <reports@rootsradar.cc>";

export interface SendPaidReportEmailParams {
  to: string;
  scanId: string;
  contractId: string;
  tier: PaidReportTier;
  locale: Locale;
}

export interface SendEmailResult {
  sent: boolean;
  emailId?: string;
  skippedReason?: string;
}

export function isResendConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

function resolveSiteOrigin(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (raw) {
    try {
      const parsed = new URL(raw);
      if (parsed.protocol === "https:") return parsed.origin;
    } catch {
      // Fallback to canonical production domain
    }
  }
  return "https://rootsradar.cc";
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildEmailContent(params: {
  reportUrl: string;
  tier: PaidReportTier;
  locale: Locale;
  supportEmail?: string;
}): { subject: string; html: string; text: string } {
  const { reportUrl, tier, locale, supportEmail } = params;
  const isFullDossier = tier === "full_dossier";

  const copy =
    locale === "ru"
      ? {
          tierLabel: isFullDossier
            ? "Полное досье на гражданство"
            : "Глубокий архивный отчёт",
          subject: isFullDossier
            ? "Ваш доступ к полному досье Roots Radar открыт"
            : "Ссылка на ваш глубокий архивный отчёт Roots Radar",
          heading: "Оплата подтверждена — отчёт уже готовится",
          intro: `Доступ к пакету «${isFullDossier ? "Полное досье на гражданство" : "Глубокий архивный отчёт"}» активирован. Глубокое исследование архивов уже запущено и обычно занимает 40–90 секунд.`,
          cta: "Открыть мой отчёт",
          bookmarkNote:
            "Сохраните это письмо: по ссылке выше вы сможете вернуться к своему отчёту в любой момент с любого устройства.",
          fallbackLabel: "Если кнопка не открывается, скопируйте ссылку в браузер:",
          footer: supportEmail
            ? `Есть вопросы по заказу? Просто ответьте на это письмо или напишите на ${supportEmail}.`
            : "Это автоматическое письмо с ссылкой на ваш оплаченный отчёт Roots Radar.",
        }
      : locale === "uk"
        ? {
            tierLabel: isFullDossier
              ? "Повне досьє на громадянство"
              : "Глибокий архівний звіт",
            subject: isFullDossier
              ? "Ваш доступ до повного досьє Roots Radar відкрито"
              : "Посилання на ваш глибокий архівний звіт Roots Radar",
            heading: "Оплату підтверджено — звіт уже готується",
            intro: `Доступ до пакета «${isFullDossier ? "Повне досьє на громадянство" : "Глибокий архівний звіт"}» активовано. Глибоке дослідження архівів уже запущено й зазвичай триває 40–90 секунд.`,
            cta: "Відкрити мій звіт",
            bookmarkNote:
              "Збережіть цей лист: за посиланням вище ви зможете повернутися до свого звіту будь-коли з будь-якого пристрою.",
            fallbackLabel:
              "Якщо кнопка не відкривається, скопіюйте посилання у браузер:",
            footer: supportEmail
              ? `Маєте питання щодо замовлення? Просто дайте відповідь на цей лист або напишіть на ${supportEmail}.`
              : "Це автоматичний лист із посиланням на ваш оплачений звіт Roots Radar.",
          }
        : {
            tierLabel: isFullDossier
              ? "Full Citizenship Dossier"
              : "Deep Archive Report",
            subject: isFullDossier
              ? "Your Roots Radar Full Citizenship Dossier is unlocked"
              : "Your Roots Radar Deep Archive Report link",
            heading: "Payment confirmed — your report is being prepared",
            intro: `Your "${isFullDossier ? "Full Citizenship Dossier" : "Deep Archive Report"}" upgrade is now active. Deep archival research is already running and typically completes within 40–90 seconds.`,
            cta: "Open My Report",
            bookmarkNote:
              "Keep this email: you can return to your report anytime from any device using the private link above.",
            fallbackLabel: "If the button does not work, copy this link into your browser:",
            footer: supportEmail
              ? `Questions about your order? Just reply to this email or contact ${supportEmail}.`
              : "This is an automated receipt containing the private link to your Roots Radar report.",
          };

  const safeUrl = escapeHtml(reportUrl);
  const html = `<!doctype html>
<html lang="${locale}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(copy.subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f6f3ee;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1b1f2a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f6f3ee;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#ffffff;border:1px solid #e6e0d5;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="padding:24px 28px;background-color:#1c2541;color:#ffffff;">
              <div style="font-size:13px;letter-spacing:0.08em;text-transform:uppercase;color:#c9b489;font-weight:600;">Roots Radar</div>
              <div style="margin-top:6px;font-size:20px;font-weight:700;line-height:1.3;">${escapeHtml(copy.heading)}</div>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <div style="display:inline-block;padding:4px 10px;border-radius:999px;background-color:#eef2ff;color:#1c2541;font-size:12px;font-weight:600;margin-bottom:14px;">
                ${escapeHtml(copy.tierLabel)}
              </div>
              <p style="margin:0 0 22px;font-size:15px;line-height:1.6;color:#2c3242;">
                ${escapeHtml(copy.intro)}
              </p>
              <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 0 22px;">
                <tr>
                  <td style="border-radius:10px;background-color:#1c2541;">
                    <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:13px 24px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;">
                      ${escapeHtml(copy.cta)} &rarr;
                    </a>
                  </td>
                </tr>
              </table>
              <p style="margin:0 0 16px;font-size:14px;line-height:1.55;color:#4f5666;">
                ${escapeHtml(copy.bookmarkNote)}
              </p>
              <p style="margin:0 0 6px;font-size:12px;color:#747b8a;">
                ${escapeHtml(copy.fallbackLabel)}
              </p>
              <p style="margin:0;font-size:12px;word-break:break-all;color:#1c2541;">
                <a href="${safeUrl}" style="color:#1c2541;">${safeUrl}</a>
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:18px 28px;border-top:1px solid #eee8dd;background-color:#faf8f4;font-size:12px;line-height:1.5;color:#6c7382;">
              ${escapeHtml(copy.footer)}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    copy.heading,
    "",
    copy.intro,
    "",
    `${copy.cta}: ${reportUrl}`,
    "",
    copy.bookmarkNote,
    "",
    copy.footer,
  ].join("\n");

  return { subject: copy.subject, html, text };
}

/**
 * Sends a transactional email via Resend with the buyer's permanent private report link.
 * Never throws: failures are reported to PostHog Error Tracking and console logs so payment fulfillment never breaks.
 */
export async function sendPaidReportEmail(
  params: SendPaidReportEmailParams
): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { sent: false, skippedReason: "resend_not_configured" };
  }

  const to = params.to.trim();
  if (!to || !to.includes("@")) {
    return { sent: false, skippedReason: "invalid_recipient" };
  }

  const from = process.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_FROM;
  const supportEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() || undefined;
  const reportUrl = `${resolveSiteOrigin()}/report/${encodeURIComponent(params.scanId)}`;
  const { subject, html, text } = buildEmailContent({
    reportUrl,
    tier: params.tier,
    locale: params.locale,
    supportEmail,
  });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);

  try {
    const res = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `roots-order-${params.contractId}`,
      },
      body: JSON.stringify({
        from,
        to: [to],
        ...(supportEmail ? { reply_to: supportEmail } : {}),
        subject,
        html,
        text,
      }),
      cache: "no-store",
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      reportApiFailure({
        provider: "resend",
        operation: "send_paid_report_email",
        statusCode: res.status,
        detail: errBody.slice(0, 220) || `HTTP ${res.status}`,
        tier: params.tier,
        scanId: params.scanId,
        severity: "error",
      });
      return { sent: false, skippedReason: `http_${res.status}` };
    }

    const data = (await res.json().catch(() => ({}))) as { id?: string };
    console.log("Resend paid report email sent:", {
      scanId: params.scanId,
      tier: params.tier,
      emailId: data.id,
    });
    return { sent: true, emailId: data.id };
  } catch (err) {
    clearTimeout(timer);
    reportApiFailure({
      provider: "resend",
      operation: "send_paid_report_email",
      error: err,
      tier: params.tier,
      scanId: params.scanId,
      severity: "error",
    });
    return { sent: false, skippedReason: "network_error" };
  }
}

export interface SendFreeReportEmailParams {
  to: string;
  scanId: string;
  locale: Locale;
  surnames: string[];
  countries: string[];
  leadsCount: number;
}

function buildFreeReportEmailContent(params: {
  reportUrl: string;
  locale: Locale;
  surnames: string[];
  countries: string[];
  leadsCount: number;
  supportEmail?: string;
}): { subject: string; html: string; text: string } {
  const { reportUrl, locale, surnames, countries, leadsCount, supportEmail } =
    params;
  const surnameSummary = surnames.slice(0, 4).join(", ");
  const countrySummary = countries.slice(0, 4).join(", ");

  const copy =
    locale === "ru"
      ? {
          subject: surnameSummary
            ? `Ваш отчёт Roots Radar по фамилии ${surnames[0]}`
            : "Ссылка на ваш бесплатный отчёт Roots Radar",
          heading: "Ваш отчёт по корням сохранён",
          intro:
            leadsCount > 0
              ? `Мы сохранили вашу персональную ссылку на отчёт Roots Radar. В открытых архивах найдено ${leadsCount} записей${countrySummary ? ` (совпадения по странам: ${countrySummary})` : ""}.`
              : `Мы сохранили вашу персональную ссылку на отчёт Roots Radar${countrySummary ? ` (совпадения по границам: ${countrySummary})` : ""}. Вы можете вернуться к карте и дополнить дерево в любой момент.`,
          surnamesLabel: "Проверенные фамилии:",
          cta: "Открыть мой отчёт",
          nextTip:
            "Когда будете готовы перейти от открытых баз к официальным справкам, прямо внутри отчёта можно получить точные архивные фонды и готовые письма-запросы на языке нужного архива.",
          footer: supportEmail
            ? `Вопросы по отчёту? Просто ответьте на это письмо или напишите на ${supportEmail}.`
            : "Вы получили это письмо, потому что запросили копию бесплатного отчёта Roots Radar.",
        }
      : locale === "uk"
        ? {
            subject: surnameSummary
              ? `Ваш звіт Roots Radar за прізвищем ${surnames[0]}`
              : "Посилання на ваш безкоштовний звіт Roots Radar",
            heading: "Ваш звіт про коріння збережено",
            intro:
              leadsCount > 0
                ? `Ми зберегли ваше персональне посилання на звіт Roots Radar. У відкритих архівах знайдено ${leadsCount} записів${countrySummary ? ` (збіги по країнах: ${countrySummary})` : ""}.`
                : `Ми зберегли ваше персональне посилання на звіт Roots Radar${countrySummary ? ` (збіги за кордонами: ${countrySummary})` : ""}. Ви можете повернутися до мапи й доповнити дерево будь-коли.`,
            surnamesLabel: "Перевірені прізвища:",
            cta: "Відкрити мій звіт",
            nextTip:
              "Коли будете готові перейти до офіційних довідок, усередині звіту можна отримати точні архівні фонди та готові листи-запити мовою архіву.",
            footer: supportEmail
              ? `Маєте запитання? Просто відповідайте на цей лист або пишіть на ${supportEmail}.`
              : "Ви отримали цей лист, бо запросили копію безкоштовного звіту Roots Radar.",
          }
        : {
            subject: surnameSummary
              ? `Your Roots Radar report for ${surnames[0]}`
              : "Your saved Roots Radar report link",
            heading: "Your roots report is saved",
            intro:
              leadsCount > 0
                ? `Here is your permanent link to your Roots Radar report. Live public archive search found ${leadsCount} records${countrySummary ? ` (matched regions: ${countrySummary})` : ""}.`
                : `Here is your permanent link to your Roots Radar report${countrySummary ? ` (historical border matches: ${countrySummary})` : ""}. You can return anytime to expand your family tree.`,
            surnamesLabel: "Surnames analyzed:",
            cta: "Open My Report",
            nextTip:
              "Whenever you're ready to move from open records to official certificates, you can unlock exact regional archive fonds and ready-to-send archive letters right inside your report.",
            footer: supportEmail
              ? `Questions about your report? Reply to this email or contact ${supportEmail}.`
              : "You received this email because you requested a copy of your free Roots Radar report.",
          };

  const safeUrl = escapeHtml(reportUrl);
  const surnameBlock = surnameSummary
    ? `<p style="margin:0 0 18px;padding:12px 14px;border-radius:10px;background-color:#faf8f4;border:1px solid #e6e0d5;font-size:13px;color:#1c2541;"><strong>${escapeHtml(copy.surnamesLabel)}</strong> ${escapeHtml(surnameSummary)}</p>`
    : "";

  const html = `<!doctype html>
<html lang="${locale}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(copy.subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f6f3ee;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1b1f2a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f6f3ee;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#ffffff;border:1px solid #e6e0d5;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="padding:22px 28px;background-color:#172b4d;color:#ffffff;">
              <div style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#e4b865;font-weight:700;">Roots Radar</div>
              <div style="margin-top:6px;font-size:20px;font-weight:700;line-height:1.3;">${escapeHtml(copy.heading)}</div>
            </td>
          </tr>
          <tr>
            <td style="padding:26px 28px;">
              <p style="margin:0 0 18px;font-size:15px;line-height:1.6;color:#2c3242;">${escapeHtml(copy.intro)}</p>
              ${surnameBlock}
              <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 0 20px;">
                <tr>
                  <td style="border-radius:10px;background-color:#172b4d;">
                    <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:13px 24px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;">
                      ${escapeHtml(copy.cta)} &rarr;
                    </a>
                  </td>
                </tr>
              </table>
              <p style="margin:0 0 14px;font-size:13px;line-height:1.55;color:#4f5666;">${escapeHtml(copy.nextTip)}</p>
              <p style="margin:0;font-size:12px;word-break:break-all;color:#172b4d;"><a href="${safeUrl}" style="color:#172b4d;">${safeUrl}</a></p>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 28px;border-top:1px solid #eee8dd;background-color:#faf8f4;font-size:12px;line-height:1.5;color:#6c7382;">
              ${escapeHtml(copy.footer)}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    copy.heading,
    "",
    copy.intro,
    surnameSummary ? `${copy.surnamesLabel} ${surnameSummary}` : "",
    "",
    `${copy.cta}: ${reportUrl}`,
    "",
    copy.nextTip,
    "",
    copy.footer,
  ]
    .filter(Boolean)
    .join("\n");

  return { subject: copy.subject, html, text };
}

/**
 * Sends a free saved-report link email via Resend when a user explicitly requests it.
 */
export async function sendFreeReportEmail(
  params: SendFreeReportEmailParams
): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { sent: false, skippedReason: "resend_not_configured" };
  }

  const to = params.to.trim();
  if (!to || !to.includes("@")) {
    return { sent: false, skippedReason: "invalid_recipient" };
  }

  const from = process.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_FROM;
  const supportEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() || undefined;
  const reportUrl = `${resolveSiteOrigin()}/report/${encodeURIComponent(params.scanId)}`;
  const { subject, html, text } = buildFreeReportEmailContent({
    reportUrl,
    locale: params.locale,
    surnames: params.surnames,
    countries: params.countries,
    leadsCount: params.leadsCount,
    supportEmail,
  });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);

  try {
    const res = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        ...(supportEmail ? { reply_to: supportEmail } : {}),
        subject,
        html,
        text,
      }),
      cache: "no-store",
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      reportApiFailure({
        provider: "resend",
        operation: "send_free_report_email",
        statusCode: res.status,
        detail: errBody.slice(0, 220) || `HTTP ${res.status}`,
        scanId: params.scanId,
        severity: "warning",
      });
      return { sent: false, skippedReason: `http_${res.status}` };
    }

    const data = (await res.json().catch(() => ({}))) as { id?: string };
    return { sent: true, emailId: data.id };
  } catch (err) {
    clearTimeout(timer);
    reportApiFailure({
      provider: "resend",
      operation: "send_free_report_email",
      error: err,
      scanId: params.scanId,
      severity: "warning",
    });
    return { sent: false, skippedReason: "network_error" };
  }
}

export interface SendDeepReportReadyEmailParams {
  to: string;
  scanId: string;
  tier: Exclude<PaidReportTier, "basic">;
  locale: Locale;
  lettersCount: number;
  townsCount: number;
  pathwaysCount?: number;
}

function buildDeepReadyEmailContent(params: {
  reportUrl: string;
  tier: Exclude<PaidReportTier, "basic">;
  locale: Locale;
  lettersCount: number;
  townsCount: number;
  pathwaysCount: number;
  supportEmail?: string;
}): { subject: string; html: string; text: string } {
  const {
    reportUrl,
    tier,
    locale,
    lettersCount,
    townsCount,
    pathwaysCount,
    supportEmail,
  } = params;
  const isFullDossier = tier === "full_dossier";

  const copy =
    locale === "ru"
      ? {
          badge: isFullDossier
            ? "Полное досье готово"
            : "Глубокий архивный отчёт готов",
          subject: isFullDossier
            ? "Ваше полное досье Roots Radar готово к просмотру"
            : "Ваши архивные фонды и письма-запросы Roots Radar готовы",
          heading: "Глубокое исследование завершено",
          intro: isFullDossier
            ? `Ваше полное досье готово: подготовлено писем в архивы — ${lettersCount}, разобрано населённых пунктов и фондов — ${townsCount}, программ гражданства и ВНЖ в аудите 2026 — ${pathwaysCount}. Вы можете открыть отчёт и сохранить PDF-версию.`
            : `Ваш глубокий архивный отчёт готов: подготовлено готовых писем-запросов — ${lettersCount}, разобрано населённых пунктов и фондов — ${townsCount}. Откройте отчёт, чтобы скопировать письма и перейти к 7 закрытым базам.`,
          cta: "Открыть готовый отчёт",
          upgradeHint: !isFullDossier
            ? "Нужен правовой аудит по законам 2026 года, проверка ограничений и пошаговый маршрут в PDF? Внутри отчёта можно обновиться до Полного досье, доплатив только разницу +€10."
            : "Совет: сохраните PDF-версию через кнопку печати внутри отчёта, чтобы удобно показать досье родным или профильному юристу.",
          footer: supportEmail
            ? `Есть вопросы по найденным архивам? Ответьте на это письмо или напишите на ${supportEmail}.`
            : "Это автоматическое уведомление о готовности вашего оплаченного отчёта Roots Radar.",
        }
      : locale === "uk"
        ? {
            badge: isFullDossier
              ? "Повне досьє готове"
              : "Глибокий архівний звіт готовий",
            subject: isFullDossier
              ? "Ваше повне досьє Roots Radar готове до перегляду"
              : "Ваші архівні фонди й листи-запити Roots Radar готові",
            heading: "Глибоке дослідження завершено",
            intro: isFullDossier
              ? `Ваше повне досьє готове: підготовлено листів до архівів — ${lettersCount}, розібрано населених пунктів і фондів — ${townsCount}, програм громадянства в аудиті 2026 — ${pathwaysCount}. Ви можете відкрити звіт і зберегти PDF.`
              : `Ваш глибокий архівний звіт готовий: підготовлено готових листів-запитів — ${lettersCount}, розібрано населених пунктів і фондів — ${townsCount}. Відкрийте звіт, щоб скопіювати листи й перейти до 7 закритих баз.`,
            cta: "Відкрити готовий звіт",
            upgradeHint: !isFullDossier
              ? "Потрібен правовий аудит за законами 2026 року та покроковий маршрут у PDF? Усередині звіту можна оновитися до Повного досьє, доплативши лише різницю +€10."
              : "Порада: збережіть PDF-версію через кнопку друку всередині звіту, щоб показати досьє рідним або профільному юристу.",
            footer: supportEmail
              ? `Маєте запитання щодо архівів? Дайте відповідь на цей лист або напишіть на ${supportEmail}.`
              : "Це автоматичне сповіщення про готовність вашого оплаченого звіту Roots Radar.",
          }
        : {
            badge: isFullDossier
              ? "Full Dossier Ready"
              : "Deep Archive Report Ready",
            subject: isFullDossier
              ? "Your Roots Radar Full Citizenship Dossier is ready"
              : "Your Roots Radar archive fonds & inquiry letters are ready",
            heading: "Your deep archival research is complete",
            intro: isFullDossier
              ? `Your Full Citizenship Dossier is ready: ${lettersCount} archive inquiry letter(s) drafted, ${townsCount} ancestral town(s)/fonds mapped, and ${pathwaysCount} citizenship pathway(s) audited under 2026 rules. Open your report to review or print your PDF.`
              : `Your Deep Archive report is ready: ${lettersCount} archive inquiry letter(s) drafted and ${townsCount} ancestral town(s)/fonds mapped. Open your report to copy your letters and access all 7 pre-filled gated databases.`,
            cta: "Open Completed Report",
            upgradeHint: !isFullDossier
              ? "Want a 2026 legal eligibility & blocker audit plus a printable PDF filing roadmap? You can upgrade inside your report at any time for only the +€10 difference."
              : "Tip: save a printable PDF copy directly from your report to share with relatives or a licensed immigration attorney.",
            footer: supportEmail
              ? `Questions about your archive results? Reply to this email or contact ${supportEmail}.`
              : "This is an automated notification that your Roots Radar deep research report is ready.",
          };

  const safeUrl = escapeHtml(reportUrl);
  const html = `<!doctype html>
<html lang="${locale}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(copy.subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f6f3ee;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1b1f2a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f6f3ee;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#ffffff;border:1px solid #e6e0d5;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="padding:22px 28px;background-color:#172b4d;color:#ffffff;">
              <div style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#e4b865;font-weight:700;">Roots Radar</div>
              <div style="margin-top:6px;font-size:20px;font-weight:700;line-height:1.3;">${escapeHtml(copy.heading)}</div>
            </td>
          </tr>
          <tr>
            <td style="padding:26px 28px;">
              <div style="display:inline-block;padding:4px 10px;border-radius:999px;background-color:#eef7f2;color:#1e4f38;font-size:12px;font-weight:700;margin-bottom:14px;">
                ${escapeHtml(copy.badge)}
              </div>
              <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#2c3242;">${escapeHtml(copy.intro)}</p>
              <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 0 20px;">
                <tr>
                  <td style="border-radius:10px;background-color:#172b4d;">
                    <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:13px 24px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;">
                      ${escapeHtml(copy.cta)} &rarr;
                    </a>
                  </td>
                </tr>
              </table>
              <p style="margin:0 0 14px;padding:12px 14px;border-radius:10px;background-color:#faf8f4;border:1px solid #e6e0d5;font-size:13px;line-height:1.55;color:#4f5666;">${escapeHtml(copy.upgradeHint)}</p>
              <p style="margin:0;font-size:12px;word-break:break-all;color:#172b4d;"><a href="${safeUrl}" style="color:#172b4d;">${safeUrl}</a></p>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 28px;border-top:1px solid #eee8dd;background-color:#faf8f4;font-size:12px;line-height:1.5;color:#6c7382;">
              ${escapeHtml(copy.footer)}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    copy.heading,
    "",
    copy.intro,
    "",
    `${copy.cta}: ${reportUrl}`,
    "",
    copy.upgradeHint,
    "",
    copy.footer,
  ].join("\n");

  return { subject: copy.subject, html, text };
}

/**
 * Sends a notification email once background Deep Research finishes so buyers who closed the tab return to their completed dossier.
 */
export async function sendDeepReportReadyEmail(
  params: SendDeepReportReadyEmailParams
): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { sent: false, skippedReason: "resend_not_configured" };
  }

  const to = params.to.trim();
  if (!to || !to.includes("@")) {
    return { sent: false, skippedReason: "invalid_recipient" };
  }

  const from = process.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_FROM;
  const supportEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() || undefined;
  const reportUrl = `${resolveSiteOrigin()}/report/${encodeURIComponent(params.scanId)}`;
  const { subject, html, text } = buildDeepReadyEmailContent({
    reportUrl,
    tier: params.tier,
    locale: params.locale,
    lettersCount: params.lettersCount,
    townsCount: params.townsCount,
    pathwaysCount: params.pathwaysCount ?? 0,
    supportEmail,
  });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);

  try {
    const res = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `roots-ready-${params.scanId}-${params.tier}`,
      },
      body: JSON.stringify({
        from,
        to: [to],
        ...(supportEmail ? { reply_to: supportEmail } : {}),
        subject,
        html,
        text,
      }),
      cache: "no-store",
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      reportApiFailure({
        provider: "resend",
        operation: "send_deep_ready_email",
        statusCode: res.status,
        detail: errBody.slice(0, 220) || `HTTP ${res.status}`,
        tier: params.tier,
        scanId: params.scanId,
        severity: "warning",
      });
      return { sent: false, skippedReason: `http_${res.status}` };
    }

    const data = (await res.json().catch(() => ({}))) as { id?: string };
    return { sent: true, emailId: data.id };
  } catch (err) {
    clearTimeout(timer);
    reportApiFailure({
      provider: "resend",
      operation: "send_deep_ready_email",
      error: err,
      tier: params.tier,
      scanId: params.scanId,
      severity: "warning",
    });
    return { sent: false, skippedReason: "network_error" };
  }
}

export interface SendScanPassEmailParams {
  to: string;
  contractId: string;
  locale: Locale;
  dailyLimit: number;
  durationDays: number;
  expiresAt: number;
}

function buildScanPassEmailContent(params: {
  treeUrl: string;
  locale: Locale;
  dailyLimit: number;
  durationDays: number;
  expiresAt: number;
  supportEmail?: string;
}): { subject: string; html: string; text: string } {
  const { treeUrl, locale, dailyLimit, durationDays, expiresAt, supportEmail } =
    params;
  const formattedUntil = new Intl.DateTimeFormat(
    locale === "ru" ? "ru-RU" : locale === "uk" ? "uk-UA" : "en-GB",
    { day: "numeric", month: "long", year: "numeric" }
  ).format(new Date(expiresAt));

  const copy =
    locale === "ru"
      ? {
          badge: `Пакет проверок • ${dailyLimit} сканов/день`,
          subject: `Лимит Roots Radar снят на ${durationDays} дней (до ${dailyLimit} проверок/день)`,
          heading: "Расширенный лимит проверок активирован",
          intro: `Оплата подтверждена. В течение ${durationDays} дней (до ${formattedUntil}) вы можете запускать до ${dailyLimit} живых проверок предков в сутки — по любым фамилиям и веткам семьи.`,
          note: "Пакет снимает дневной лимит живых проверок без подписки и автопродления. Если по одной из веток захочется открыть глубокий архивный поиск или полное досье, его можно заказать прямо внутри отчёта.",
          cta: "Перейти к проверке предков",
          footer: supportEmail
            ? `Вопросы по заказу? Ответьте на это письмо или напишите на ${supportEmail}.`
            : "Это автоматическое подтверждение активации расширенного лимита Roots Radar.",
        }
      : locale === "uk"
        ? {
            badge: `Пакет перевірок • ${dailyLimit} сканів/день`,
            subject: `Ліміт Roots Radar знято на ${durationDays} днів (до ${dailyLimit} перевірок/день)`,
            heading: "Розширений ліміт перевірок активовано",
            intro: `Оплату підтверджено. Протягом ${durationDays} днів (до ${formattedUntil}) ви можете запускати до ${dailyLimit} живих перевірок предків на добу — за будь-якими прізвищами та гілками родини.`,
            note: "Пакет знімає денний ліміт живих перевірок без підписки й автоподовження. Якщо по одній із гілок знадобиться глибокий архівний пошук або повне досьє, його можна замовити всередині звіту.",
            cta: "Перейти до перевірки предків",
            footer: supportEmail
              ? `Запитання щодо замовлення? Відповідайте на цей лист або напишіть на ${supportEmail}.`
              : "Це автоматичне підтвердження активації розширеного ліміту Roots Radar.",
          }
        : {
            badge: `Scan Pass • ${dailyLimit} scans/day`,
            subject: `Your Roots Radar ${durationDays}-day Scan Pass is active (${dailyLimit} scans/day)`,
            heading: "Expanded daily scan limit unlocked",
            intro: `Payment confirmed. For the next ${durationDays} days (until ${formattedUntil}), you can run up to ${dailyLimit} live ancestor scans per day across as many surnames and branches as you like.`,
            note: "This one-time pass lifts your daily live-scan limit with no subscription or auto-renewal. Whenever a promising branch turns up, you can optionally unlock Deep Archive or Full Dossier inside that specific report.",
            cta: "Continue Searching Ancestors",
            footer: supportEmail
              ? `Questions about your order? Reply to this email or contact ${supportEmail}.`
              : "This is an automated confirmation of your Roots Radar Scan Pass.",
          };

  const safeUrl = escapeHtml(treeUrl);
  const html = `<!doctype html>
<html lang="${locale}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(copy.subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f6f3ee;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1b1f2a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f6f3ee;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#ffffff;border:1px solid #e6e0d5;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="padding:22px 28px;background-color:#172b4d;color:#ffffff;">
              <div style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#e4b865;font-weight:700;">Roots Radar</div>
              <div style="margin-top:6px;font-size:20px;font-weight:700;line-height:1.3;">${escapeHtml(copy.heading)}</div>
            </td>
          </tr>
          <tr>
            <td style="padding:26px 28px;">
              <div style="display:inline-block;padding:4px 10px;border-radius:999px;background-color:#eef7f2;color:#1e4f38;font-size:12px;font-weight:700;margin-bottom:14px;">
                ${escapeHtml(copy.badge)}
              </div>
              <p style="margin:0 0 18px;font-size:15px;line-height:1.6;color:#2c3242;">${escapeHtml(copy.intro)}</p>
              <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 0 20px;">
                <tr>
                  <td style="border-radius:10px;background-color:#172b4d;">
                    <a href="${safeUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:13px 24px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;">
                      ${escapeHtml(copy.cta)} &rarr;
                    </a>
                  </td>
                </tr>
              </table>
              <p style="margin:0;padding:12px 14px;border-radius:10px;background-color:#faf8f4;border:1px solid #e6e0d5;font-size:13px;line-height:1.55;color:#4f5666;">${escapeHtml(copy.note)}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 28px;border-top:1px solid #eee8dd;background-color:#faf8f4;font-size:12px;line-height:1.5;color:#6c7382;">
              ${escapeHtml(copy.footer)}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    copy.heading,
    "",
    copy.intro,
    "",
    `${copy.cta}: ${treeUrl}`,
    "",
    copy.note,
    "",
    copy.footer,
  ].join("\n");

  return { subject: copy.subject, html, text };
}

export async function sendScanPassEmail(
  params: SendScanPassEmailParams
): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { sent: false, skippedReason: "resend_not_configured" };
  }

  const to = params.to.trim();
  if (!to || !to.includes("@")) {
    return { sent: false, skippedReason: "invalid_recipient" };
  }

  const from = process.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_FROM;
  const supportEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() || undefined;
  const treeUrl = `${resolveSiteOrigin()}/tree`;
  const { subject, html, text } = buildScanPassEmailContent({
    treeUrl,
    locale: params.locale,
    dailyLimit: params.dailyLimit,
    durationDays: params.durationDays,
    expiresAt: params.expiresAt,
    supportEmail,
  });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);

  try {
    const res = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `roots-scan-pass-${params.contractId}`,
      },
      body: JSON.stringify({
        from,
        to: [to],
        ...(supportEmail ? { reply_to: supportEmail } : {}),
        subject,
        html,
        text,
      }),
      cache: "no-store",
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      reportApiFailure({
        provider: "resend",
        operation: "send_scan_pass_email",
        statusCode: res.status,
        detail: errBody.slice(0, 220) || `HTTP ${res.status}`,
        severity: "warning",
      });
      return { sent: false, skippedReason: `http_${res.status}` };
    }

    const data = (await res.json().catch(() => ({}))) as { id?: string };
    return { sent: true, emailId: data.id };
  } catch (err) {
    clearTimeout(timer);
    reportApiFailure({
      provider: "resend",
      operation: "send_scan_pass_email",
      error: err,
      severity: "warning",
    });
    return { sent: false, skippedReason: "network_error" };
  }
}
