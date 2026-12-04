import { PostHog } from "posthog-node";

export type ExternalApiProvider =
  | "gemini"
  | "openai"
  | "serper"
  | "lava"
  | "supabase"
  | "resend"
  | "openlist"
  | "wikitree"
  | "gwar"
  | "compgen"
  | "nominatim"
  | "quota";

export type ErrorSeverity = "warning" | "error" | "fatal";

export interface ReportApiFailureParams {
  provider: ExternalApiProvider;
  operation: string;
  statusCode?: number;
  model?: string;
  error?: unknown;
  detail?: string;
  severity?: ErrorSeverity;
  fallbackUsed?: boolean;
  tier?: string;
  scanId?: string;
  /** Minimum interval (ms) between PostHog captures for the same fingerprint. Set 0 to never throttle. */
  throttleMs?: number;
  extra?: Record<string, string | number | boolean | undefined>;
}

export interface ServerExceptionContext {
  source: string;
  pathname?: string;
  routePath?: string;
  routeType?: string;
  method?: string;
  statusCode?: number;
  scanId?: string;
  tier?: string;
  severity?: ErrorSeverity;
  immediate?: boolean;
  throttleMs?: number;
  extra?: Record<string, string | number | boolean | undefined>;
}

const SERVER_DISTINCT_ID = "server:roots-radar";
const MAX_THROTTLE_KEYS = 200;

let posthogClient: PostHog | null = null;
let initialized = false;

const throttleState = new Map<
  string,
  { lastSentAt: number; suppressed: number }
>();

function getPostHogConfig(): { apiKey: string; host: string } | null {
  if (process.env.NODE_ENV === "test") return null;
  const apiKey =
    process.env.POSTHOG_API_KEY?.trim() ||
    process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim();
  if (!apiKey) return null;

  const host =
    process.env.POSTHOG_HOST?.trim() ||
    process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim() ||
    "https://us.i.posthog.com";

  return { apiKey, host };
}

export function getPostHogServer(): PostHog | null {
  if (initialized) return posthogClient;
  initialized = true;

  const cfg = getPostHogConfig();
  if (!cfg) return null;

  try {
    posthogClient = new PostHog(cfg.apiKey, {
      host: cfg.host,
      enableExceptionAutocapture: true,
      flushAt: 5,
      flushInterval: 5000,
      disableGeoip: true,
    });
  } catch (err) {
    console.warn("Failed to initialize PostHog server error tracker:", err);
    posthogClient = null;
  }

  return posthogClient;
}

/**
 * Strips secrets, tokens, emails, and query strings before sending error text to PostHog.
 */
export function sanitizeErrorText(raw: unknown, maxLen = 240): string {
  const str =
    raw instanceof Error
      ? `${raw.name}: ${raw.message}`
      : typeof raw === "string"
        ? raw
        : raw != null
          ? String(raw)
          : "";

  return str
    .replace(/\bBearer\s+[A-Za-z0-9._~+/=-]+/gi, "Bearer [REDACTED]")
    .replace(/\b(sk|pk|phc|phx)_[A-Za-z0-9_-]{8,}\b/g, "$1_[REDACTED]")
    .replace(/\bAIza[0-9A-Za-z_-]{20,}\b/g, "AIza[REDACTED]")
    .replace(
      /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g,
      "[EMAIL_REDACTED]"
    )
    .replace(/(https?:\/\/[^\s?#]+)\?[^\s#)]+/g, "$1?[REDACTED]")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

function classifyFailureCategory(
  statusCode?: number,
  error?: unknown,
  detail?: string
): string {
  if (typeof statusCode === "number" && statusCode > 0) {
    if (statusCode === 429) return "rate_limit";
    if (statusCode === 401 || statusCode === 402 || statusCode === 403) {
      return "auth_or_quota";
    }
    if (statusCode === 404) return "not_found";
    if (statusCode === 408 || statusCode === 504) return "timeout";
    if (statusCode >= 500) return "server_error";
    if (statusCode >= 400) return `http_${statusCode}`;
  }

  const text = `${sanitizeErrorText(error, 160)} ${detail ?? ""}`.toLowerCase();
  if (
    (error instanceof Error && error.name === "AbortError") ||
    text.includes("aborterror") ||
    text.includes("timeout") ||
    text.includes("timed out")
  ) {
    return "timeout";
  }
  if (
    text.includes("quota") ||
    text.includes("credit") ||
    text.includes("insufficient") ||
    text.includes("billing") ||
    text.includes("rate limit") ||
    text.includes("resource_exhausted")
  ) {
    return "quota_or_rate_limit";
  }
  if (text.includes("json") || text.includes("unexpected token")) {
    return "parse_error";
  }
  if (text.includes("empty")) {
    return "empty_response";
  }
  if (
    text.includes("fetch failed") ||
    text.includes("econn") ||
    text.includes("enotfound") ||
    text.includes("network")
  ) {
    return "network";
  }
  return "error";
}

function checkThrottle(
  key: string,
  throttleMs: number
): { allowed: boolean; suppressedSinceLast: number } {
  if (throttleMs <= 0) {
    return { allowed: true, suppressedSinceLast: 0 };
  }

  const now = Date.now();
  const existing = throttleState.get(key);
  if (existing && now - existing.lastSentAt < throttleMs) {
    existing.suppressed += 1;
    return { allowed: false, suppressedSinceLast: existing.suppressed };
  }

  const suppressedSinceLast = existing?.suppressed ?? 0;
  if (!existing && throttleState.size >= MAX_THROTTLE_KEYS) {
    const oldestKey = throttleState.keys().next().value;
    if (oldestKey) throttleState.delete(oldestKey);
  }
  throttleState.set(key, { lastSentAt: now, suppressed: 0 });
  return { allowed: true, suppressedSinceLast };
}

function providerErrorName(provider: ExternalApiProvider): string {
  const names: Record<ExternalApiProvider, string> = {
    gemini: "GeminiApiError",
    openai: "OpenAiApiError",
    serper: "SerperApiError",
    lava: "LavaPaymentError",
    supabase: "SupabaseRpcError",
    resend: "ResendEmailError",
    openlist: "OpenListApiError",
    wikitree: "WikiTreeApiError",
    gwar: "GwarApiError",
    compgen: "CompGenApiError",
    nominatim: "NominatimApiError",
    quota: "QuotaGuardEvent",
  };
  return names[provider];
}

function cleanExtraProps(
  props: Record<string, string | number | boolean | undefined> | undefined
): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  if (!props) return out;
  for (const [k, v] of Object.entries(props)) {
    if (v !== undefined) {
      out[k] = typeof v === "string" ? sanitizeErrorText(v, 200) : v;
    }
  }
  return out;
}

/**
 * Reports an external API failure (429 rate limit, exhausted credits, timeout, HTTP 5xx,
 * fallback exhaustion, payment/DB failure) to both console logs and PostHog Error Tracking.
 * Strictly PII-free: never pass user names, surnames, emails, or uploaded files here.
 */
export function reportApiFailure(params: ReportApiFailureParams): void {
  const {
    provider,
    operation,
    statusCode,
    model,
    error,
    detail,
    fallbackUsed,
    tier,
    scanId,
    extra,
  } = params;

  const category = classifyFailureCategory(statusCode, error, detail);
  const severity: ErrorSeverity =
    params.severity ??
    (statusCode === 429 ||
    statusCode === 401 ||
    statusCode === 402 ||
    statusCode === 403 ||
    category === "quota_or_rate_limit"
      ? "error"
      : fallbackUsed
        ? "warning"
        : "error");

  const safeDetail = sanitizeErrorText(detail || error, 220);
  const summaryParts = [
    `[${provider}]`,
    operation,
    category,
    statusCode ? `HTTP ${statusCode}` : null,
    model ? `model=${model}` : null,
    safeDetail ? `— ${safeDetail}` : null,
  ].filter(Boolean);
  const message = summaryParts.join(" ");

  if (severity === "warning") {
    console.warn(message);
  } else {
    console.error(message);
  }

  const client = getPostHogServer();
  if (!client) return;

  const defaultThrottleMs =
    provider === "lava" || provider === "supabase" || provider === "resend"
      ? 0
      : severity === "warning"
        ? 60_000
        : 30_000;
  const throttleMs = params.throttleMs ?? defaultThrottleMs;

  const fingerprint = ["api", provider, operation, category];
  const throttleKey = `${fingerprint.join(":")}:${model ?? ""}:${statusCode ?? ""}`;
  const throttle = checkThrottle(throttleKey, throttleMs);
  if (!throttle.allowed) return;

  const syntheticError = new Error(message);
  syntheticError.name = providerErrorName(provider);
  if (error instanceof Error && error.stack) {
    syntheticError.stack = error.stack;
  }

  try {
    client.captureException(syntheticError, {
      distinctId: SERVER_DISTINCT_ID,
      level: severity,
      properties: {
        $exception_fingerprint: fingerprint,
        api_provider: provider,
        api_operation: operation,
        error_category: category,
        ...(statusCode !== undefined ? { http_status: statusCode } : {}),
        ...(model ? { ai_model: model } : {}),
        ...(fallbackUsed !== undefined ? { fallback_used: fallbackUsed } : {}),
        ...(tier ? { report_tier: tier } : {}),
        ...(scanId ? { scan_id: scanId } : {}),
        ...(throttle.suppressedSinceLast > 0
          ? { suppressed_duplicates: throttle.suppressedSinceLast }
          : {}),
        service_name: "roots-radar",
        env: process.env.NODE_ENV || "production",
        ...cleanExtraProps(extra),
      },
    });
  } catch (captureErr) {
    console.warn("PostHog captureException failed:", captureErr);
  }
}

/**
 * Reports an unexpected server exception (Next.js onRequestError, API route 500, background job crash).
 */
export async function reportServerException(
  error: unknown,
  context: ServerExceptionContext
): Promise<void> {
  const severity: ErrorSeverity = context.severity ?? "error";
  const safePath = context.pathname
    ? context.pathname.split("?")[0].slice(0, 160)
    : undefined;
  const safeMsg = sanitizeErrorText(error, 240) || "Unknown server exception";

  console.error(
    `[server:${context.source}]`,
    safePath ?? context.routePath ?? "",
    safeMsg
  );

  const client = getPostHogServer();
  if (!client) return;

  const throttleMs = context.throttleMs ?? 0;
  const throttleKey = `srv:${context.source}:${safePath ?? context.routePath ?? ""}:${safeMsg.slice(0, 60)}`;
  const throttle = checkThrottle(throttleKey, throttleMs);
  if (!throttle.allowed) return;

  const normalizedError =
    error instanceof Error
      ? new Error(sanitizeErrorText(error.message, 240) || error.name)
      : new Error(safeMsg);
  if (error instanceof Error) {
    normalizedError.name = error.name || "Error";
    if (error.stack) normalizedError.stack = error.stack;
  }

  const digest =
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof (error as { digest?: unknown }).digest === "string"
      ? (error as { digest: string }).digest
      : undefined;

  const options = {
    distinctId: SERVER_DISTINCT_ID,
    level: severity,
    properties: {
      error_source: context.source,
      ...(safePath ? { $pathname: safePath } : {}),
      ...(context.routePath ? { next_route_path: context.routePath } : {}),
      ...(context.routeType ? { next_route_type: context.routeType } : {}),
      ...(context.method ? { http_method: context.method } : {}),
      ...(context.statusCode !== undefined
        ? { http_status: context.statusCode }
        : {}),
      ...(context.scanId ? { scan_id: context.scanId } : {}),
      ...(context.tier ? { report_tier: context.tier } : {}),
      ...(digest ? { next_digest: digest } : {}),
      ...(throttle.suppressedSinceLast > 0
        ? { suppressed_duplicates: throttle.suppressedSinceLast }
        : {}),
      service_name: "roots-radar",
      env: process.env.NODE_ENV || "production",
      ...cleanExtraProps(context.extra),
    },
  };

  try {
    if (context.immediate) {
      await client.captureExceptionImmediate(normalizedError, options);
    } else {
      client.captureException(normalizedError, options);
    }
  } catch (captureErr) {
    console.warn("PostHog server exception capture failed:", captureErr);
  }
}

export async function flushErrorTracker(): Promise<void> {
  if (!posthogClient) return;
  try {
    await posthogClient.flush();
  } catch {
    // Best-effort flush
  }
}
