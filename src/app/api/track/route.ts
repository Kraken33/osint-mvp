import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/security/rateLimit";
import { readJsonBodyWithLimit } from "@/lib/security/requestValidation";
import { isValidUuid } from "@/lib/security/urlSafety";
import { callSupabaseRpc } from "@/lib/store/supabaseClient";

const ALLOWED_EVENTS = new Set([
  "landing_viewed",
  "landing_cta_clicked",
  "onboarding_intent_selected",
  "citizenship_benefits_answered",
  "citizenship_benefits_viewed",
  "citizenship_entry_mode_selected",
  "quick_step_completed",
  "citizenship_wizard_started",
  "genealogy_focus_selected",
  "tree_viewed",
  "tree_parents_added",
  "tree_example_used",
  "tree_cleared",
  "scan_started",
  "scan_completed",
  "scan_failed",
  "scan_rate_limited",
  "saved_report_viewed",
  "free_source_clicked",
  "report_link_copied",
  "deep_link_clicked",
  "results_found_match_answered",
  "results_has_docs_answered",
  "packages_screen_viewed",
  "packages_preview_tab_clicked",
  "upgrade_modal_opened",
  "tier_switched",
  "attachments_section_opened",
  "attachment_added",
  "checkout_redirected",
  "upgrade_confirmed",
  "archive_letter_copied",
  "dossier_print_clicked",
  "gedcom_exported",
  "results_bridge_viewed",
  "locked_portal_clicked",
  "more_leads_clicked",
  "pathway_upgrade_clicked",
  "free_report_emailed",
  "open_leads_load_more",
  "archive_limit_dialog_opened",
  "archive_limit_dialog_cta_clicked",
  "archive_limit_manual_clicked",
  "pricing_viewed",
  "quick_birthplace_toggled",
  "checkout_currency_changed",
  "checkout_method_changed",
  "checkout_validation_failed",
  "deep_report_ready_viewed",
  "demo_report_clicked",
  "scan_limit_dialog_opened",
  "scan_pass_checkout_redirected",
  "scan_pass_confirmed",
]);

const FORBIDDEN_PII_KEYS = new Set([
  "email",
  "firstName",
  "lastName",
  "middleName",
  "fullName",
  "name",
  "notes",
  "userNotes",
  "dataBase64",
]);

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

function clip(val: unknown, maxLen: number): string | null {
  if (typeof val !== "string") return null;
  const trimmed = val.trim();
  return trimmed ? trimmed.slice(0, maxLen) : null;
}

function sanitizeProps(raw: unknown): Record<string, unknown> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out: Record<string, unknown> = {};
  let count = 0;

  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (count >= 16) break;
    if (FORBIDDEN_PII_KEYS.has(key)) continue;
    const cleanKey = key.slice(0, 48);

    if (
      typeof value === "number" ||
      typeof value === "boolean" ||
      value === null
    ) {
      out[cleanKey] = value;
      count += 1;
    } else if (typeof value === "string") {
      out[cleanKey] = value.slice(0, 120);
      count += 1;
    } else if (Array.isArray(value)) {
      out[cleanKey] = value
        .slice(0, 8)
        .map((v) =>
          typeof v === "string"
            ? v.slice(0, 40)
            : typeof v === "number" || typeof v === "boolean"
              ? v
              : ""
        )
        .filter((v) => v !== "");
      count += 1;
    }
  }
  return out;
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = checkRateLimit("track", ip, 120, 5 * 60 * 1000);
    if (!rl.allowed) {
      // Analytics must stay silent on rate-limit drops without breaking UX
      return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
    }

    const parsedBody = await readJsonBodyWithLimit<{
      sessionId?: unknown;
      eventName?: unknown;
      path?: unknown;
      locale?: unknown;
      referrer?: unknown;
      utmSource?: unknown;
      utmMedium?: unknown;
      utmCampaign?: unknown;
      scanId?: unknown;
      props?: unknown;
    }>(req, 8192);

    if (!parsedBody.ok) {
      return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
    }

    const body = parsedBody.data;
    const eventName =
      typeof body.eventName === "string" ? body.eventName.trim() : "";
    const sessionId = clip(body.sessionId, 64);

    if (!sessionId || !ALLOWED_EVENTS.has(eventName)) {
      return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
    }

    const rawScanId = clip(body.scanId, 64);
    const scanId = rawScanId && isValidUuid(rawScanId) ? rawScanId : null;

    await callSupabaseRpc<null>("rpc_track_event", {
      p_session_id: sessionId,
      p_event_name: eventName,
      p_path: clip(body.path, 160),
      p_locale: clip(body.locale, 8),
      p_referrer: clip(body.referrer, 240),
      p_utm_source: clip(body.utmSource, 80),
      p_utm_medium: clip(body.utmMedium, 80),
      p_utm_campaign: clip(body.utmCampaign, 120),
      p_scan_id: scanId,
      p_props: sanitizeProps(body.props),
    });

    return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  } catch {
    // Analytics must never break client UX
    return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  }
}
