export type FunnelEventName =
  | "landing_viewed"
  | "landing_cta_clicked"
  | "onboarding_intent_selected"
  | "citizenship_benefits_answered"
  | "citizenship_benefits_viewed"
  | "citizenship_entry_mode_selected"
  | "quick_step_completed"
  | "citizenship_wizard_started"
  | "genealogy_focus_selected"
  | "tree_viewed"
  | "tree_parents_added"
  | "tree_example_used"
  | "tree_cleared"
  | "scan_started"
  | "scan_completed"
  | "scan_failed"
  | "scan_rate_limited"
  | "saved_report_viewed"
  | "free_source_clicked"
  | "report_link_copied"
  | "deep_link_clicked"
  | "results_found_match_answered"
  | "results_has_docs_answered"
  | "packages_screen_viewed"
  | "packages_preview_tab_clicked"
  | "upgrade_modal_opened"
  | "tier_switched"
  | "attachments_section_opened"
  | "attachment_added"
  | "checkout_redirected"
  | "upgrade_confirmed"
  | "archive_letter_copied"
  | "dossier_print_clicked"
  | "gedcom_exported"
  | "results_bridge_viewed"
  | "locked_portal_clicked"
  | "more_leads_clicked"
  | "pathway_upgrade_clicked"
  | "free_report_emailed"
  | "open_leads_load_more"
  | "archive_limit_dialog_opened"
  | "archive_limit_dialog_cta_clicked"
  | "archive_limit_manual_clicked"
  | "pricing_viewed"
  | "quick_birthplace_toggled"
  | "checkout_currency_changed"
  | "checkout_method_changed"
  | "checkout_validation_failed"
  | "deep_report_ready_viewed"
  | "demo_report_clicked"
  | "scan_limit_dialog_opened"
  | "scan_pass_checkout_redirected"
  | "scan_pass_confirmed";

export type AnalyticsProps = Record<
  string,
  string | number | boolean | string[] | undefined
>;

interface PostHogLike {
  init: (token: string, config: Record<string, unknown>) => void;
  capture: (eventName: string, properties?: Record<string, unknown>) => void;
  captureException?: (
    error: unknown,
    additionalProperties?: Record<string, unknown>
  ) => unknown;
}

interface AttributionMeta {
  referrer?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
}

const SESSION_KEY = "rr_analytics_sid_v1";
const ATTR_KEY = "rr_analytics_attr_v1";

let posthogInstance: PostHogLike | null = null;
let posthogInitStarted = false;
const queuedPostHogEvents: Array<{
  name: FunnelEventName;
  props: Record<string, unknown>;
}> = [];
const queuedPostHogExceptions: Array<{
  error: unknown;
  props?: Record<string, unknown>;
}> = [];

function getOrCreateSessionId(): string {
  if (typeof window === "undefined") return "ssr";
  try {
    const existing = window.sessionStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const next =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    window.sessionStorage.setItem(SESSION_KEY, next);
    return next;
  } catch {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }
}

function getAttribution(): AttributionMeta {
  if (typeof window === "undefined") return {};
  try {
    const existingRaw = window.sessionStorage.getItem(ATTR_KEY);
    if (existingRaw) {
      return JSON.parse(existingRaw) as AttributionMeta;
    }

    const params = new URLSearchParams(window.location.search);
    const meta: AttributionMeta = {
      referrer: document.referrer ? document.referrer.slice(0, 240) : undefined,
      utmSource: params.get("utm_source")?.trim() || undefined,
      utmMedium: params.get("utm_medium")?.trim() || undefined,
      utmCampaign: params.get("utm_campaign")?.trim() || undefined,
    };
    window.sessionStorage.setItem(ATTR_KEY, JSON.stringify(meta));
    return meta;
  } catch {
    return {};
  }
}

/**
 * Lazily initializes PostHog (EU Cloud + GDPR input masking + Session Replay)
 * after first paint so it adds 0ms to LCP/FCP.
 */
export function initAnalyticsLazy(): void {
  if (typeof window === "undefined" || posthogInitStarted) return;
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim();
  if (!key) return;

  posthogInitStarted = true;
  const host =
    process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim() || "https://eu.i.posthog.com";

  const boot = () => {
    void import("posthog-js")
      .then((mod) => {
        const ph = (mod.default ?? mod) as unknown as PostHogLike;
        ph.init(key, {
          api_host: host,
          person_profiles: "identified_only",
          capture_pageview: true,
          capture_pageleave: true,
          capture_exceptions: true,
          autocapture: true,
          disable_session_recording: false,
          session_recording: {
            maskAllInputs: true,
            maskTextSelector: "[data-ph-mask]",
          },
          persistence: "localStorage+cookie",
        });
        posthogInstance = ph;

        // Flush any events fired during the ~500ms before PostHog loaded
        while (queuedPostHogEvents.length > 0) {
          const item = queuedPostHogEvents.shift();
          if (item) {
            ph.capture(item.name, item.props);
          }
        }
        while (queuedPostHogExceptions.length > 0) {
          const item = queuedPostHogExceptions.shift();
          if (item && typeof ph.captureException === "function") {
            ph.captureException(item.error, item.props);
          }
        }
      })
      .catch(() => {
        // Ad-blocker or offline — Supabase /api/track still captures all funnel events
      });
  };

  if (typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(boot, { timeout: 1500 });
  } else {
    window.setTimeout(boot, 600);
  }
}

export function captureClientException(
  error: unknown,
  props?: Record<string, unknown>
): void {
  if (typeof window === "undefined") return;
  const safeProps = {
    path: window.location.pathname,
    ...props,
  };

  if (posthogInstance && typeof posthogInstance.captureException === "function") {
    try {
      posthogInstance.captureException(error, safeProps);
    } catch {
      // Never throw from error reporter
    }
    return;
  }

  if (process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim()) {
    queuedPostHogExceptions.push({ error, props: safeProps });
    if (queuedPostHogExceptions.length > 10) queuedPostHogExceptions.shift();
    initAnalyticsLazy();
  }
}

export function trackEvent(
  eventName: FunnelEventName,
  props: AnalyticsProps = {}
): void {
  if (typeof window === "undefined") return;

  const sessionId = getOrCreateSessionId();
  const attr = getAttribution();
  const path = window.location.pathname;
  const locale =
    typeof props.locale === "string"
      ? props.locale
      : document.documentElement.lang || "en";
  const scanId = typeof props.scanId === "string" ? props.scanId : undefined;

  const cleanProps: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(props)) {
    if (v !== undefined) cleanProps[k] = v;
  }

  // 1. Send to PostHog (or queue if PostHog is still lazy-loading)
  if (posthogInstance) {
    posthogInstance.capture(eventName, {
      ...cleanProps,
      locale,
      path,
      ...attr,
    });
  } else if (process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim()) {
    queuedPostHogEvents.push({
      name: eventName,
      props: { ...cleanProps, locale, path, ...attr },
    });
    if (queuedPostHogEvents.length > 25) queuedPostHogEvents.shift();
  }

  // 2. Always mirror to first-party /api/track -> Supabase (immune to AdBlock)
  const payload = JSON.stringify({
    sessionId,
    eventName,
    path,
    locale,
    referrer: attr.referrer,
    utmSource: attr.utmSource,
    utmMedium: attr.utmMedium,
    utmCampaign: attr.utmCampaign,
    scanId,
    props: cleanProps,
  });

  try {
    if (typeof navigator.sendBeacon === "function") {
      const blob = new Blob([payload], { type: "application/json" });
      const sent = navigator.sendBeacon("/api/track", blob);
      if (sent) return;
    }
    void fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    });
  } catch {
    // Never interrupt user actions
  }
}
