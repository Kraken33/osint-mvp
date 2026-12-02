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
          intro: `Доступ к пакету «${isFullDossier ? "Полное досье на гражданство" : "Глубокий архивный отчёт"}» активирован. ИИ-исследование архивов уже запущено и обычно занимает 40–90 секунд.`,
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
            intro: `Доступ до пакета «${isFullDossier ? "Повне досьє на громадянство" : "Глибокий архівний звіт"}» активовано. ШІ-дослідження архівів уже запущено й зазвичай триває 40–90 секунд.`,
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
            intro: `Your "${isFullDossier ? "Full Citizenship Dossier" : "Deep Archive Report"}" upgrade is now active. AI archival research is already running and typically completes within 40–90 seconds.`,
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
