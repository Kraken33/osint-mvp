import { reportApiFailure } from "@/lib/monitoring/errorTracker";
import { sanitizeExternalUrl } from "@/lib/security/urlSafety";
import type { UserAttachmentPayload } from "@/lib/tree/treeTypes";

const OPENAI_RESPONSES_URL = "https://api.openai.com/v1/responses";

export interface OpenAiCitation {
  title: string;
  url: string;
}

export interface OpenAiUsageSummary {
  inputTokens: number;
  outputTokens: number;
  webSearchCalls: number;
}

export interface OpenAiWebResearchResult {
  text: string;
  citations: OpenAiCitation[];
  modelUsed: string;
  rawModel: string;
  usage: OpenAiUsageSummary;
}

type OpenAiReasoningEffort = "none" | "low" | "medium" | "high";

interface RawOpenAiAnnotation {
  type?: string;
  url?: string;
  title?: string;
}

interface RawOpenAiContentPart {
  type?: string;
  text?: string;
  annotations?: RawOpenAiAnnotation[];
}

interface RawOpenAiOutputItem {
  type?: string;
  content?: RawOpenAiContentPart[];
  action?: {
    sources?: Array<{ url?: string; title?: string }>;
  };
}

interface RawOpenAiResponse {
  output_text?: string;
  output?: RawOpenAiOutputItem[];
  usage?: {
    input_tokens?: number;
    output_tokens?: number;
  };
  error?: {
    message?: string;
    type?: string;
    code?: string;
  };
}

export function isOpenAiConfigured(): boolean {
  return Boolean(process.env.OPENAI_API_KEY?.trim());
}

function isReasoningModel(model: string): boolean {
  const lower = model.toLowerCase();
  return (
    lower.startsWith("gpt-5") ||
    lower.startsWith("gpt-6") ||
    lower.startsWith("o3") ||
    lower.startsWith("o4") ||
    lower.startsWith("o1")
  );
}

function formatModelDisplayName(model: string, mode: "archive" | "legal"): string {
  const lower = model.toLowerCase();
  const suffix = mode === "legal" ? "Deep Legal Research" : "Web Archive Research";
  if (lower.startsWith("gpt-5.4-mini")) return `OpenAI GPT-5.4 mini ${suffix}`;
  if (lower.startsWith("gpt-5.4")) return `OpenAI GPT-5.4 ${suffix}`;
  if (lower.startsWith("gpt-5.2")) return `OpenAI GPT-5.2 ${suffix}`;
  if (lower.startsWith("gpt-5.1")) return `OpenAI GPT-5.1 ${suffix}`;
  if (lower.startsWith("gpt-5-mini")) return `OpenAI GPT-5 mini ${suffix}`;
  if (lower.startsWith("gpt-5")) return `OpenAI GPT-5 ${suffix}`;
  if (lower.startsWith("gpt-4.1-mini")) return `OpenAI GPT-4.1 mini ${suffix}`;
  if (lower.startsWith("gpt-4.1")) return `OpenAI GPT-4.1 ${suffix}`;
  return `OpenAI ${model} ${suffix}`;
}

function cleanCitationUrl(rawUrl: unknown): string | null {
  if (typeof rawUrl !== "string") return null;
  let trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.searchParams.get("utm_source") === "openai") {
      parsed.searchParams.delete("utm_source");
      trimmed = parsed.toString();
    }
  } catch {
    // Let sanitizeExternalUrl validate
  }

  return sanitizeExternalUrl(trimmed, { blockSocial: true });
}

function extractResponseText(data: RawOpenAiResponse): string {
  if (typeof data.output_text === "string" && data.output_text.trim()) {
    return data.output_text.trim();
  }

  const chunks: string[] = [];
  for (const item of data.output ?? []) {
    if (item.type !== "message" || !Array.isArray(item.content)) continue;
    for (const part of item.content) {
      if (
        (part.type === "output_text" || part.type === "text") &&
        typeof part.text === "string" &&
        part.text.trim()
      ) {
        chunks.push(part.text.trim());
      }
    }
  }
  return chunks.join("\n\n").trim();
}

function extractCitationsAndSearchCount(data: RawOpenAiResponse): {
  citations: OpenAiCitation[];
  webSearchCalls: number;
} {
  const seen = new Map<string, string>();
  let webSearchCalls = 0;

  for (const item of data.output ?? []) {
    if (item.type === "web_search_call") {
      webSearchCalls += 1;
      const sources = item.action?.sources;
      if (Array.isArray(sources)) {
        for (const src of sources) {
          const safeUrl = cleanCitationUrl(src.url);
          if (!safeUrl || seen.has(safeUrl)) continue;
          const title =
            typeof src.title === "string" && src.title.trim()
              ? src.title.trim().slice(0, 140)
              : new URL(safeUrl).hostname.replace(/^www\./, "");
          seen.set(safeUrl, title);
        }
      }
      continue;
    }

    if (item.type === "message" && Array.isArray(item.content)) {
      for (const part of item.content) {
        if (!Array.isArray(part.annotations)) continue;
        for (const ann of part.annotations) {
          if (ann.type !== "url_citation") continue;
          const safeUrl = cleanCitationUrl(ann.url);
          if (!safeUrl) continue;
          const title =
            typeof ann.title === "string" && ann.title.trim()
              ? ann.title.trim().slice(0, 140)
              : seen.get(safeUrl) || new URL(safeUrl).hostname.replace(/^www\./, "");
          // Inline citations override generic fallback titles from sources list
          seen.set(safeUrl, title);
        }
      }
    }
  }

  const citations: OpenAiCitation[] = Array.from(seen.entries())
    .slice(0, 30)
    .map(([url, title]) => ({ title, url }));

  return { citations, webSearchCalls };
}

function stripJsonFences(text: string): string {
  return text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

function resolveModelChain(tier: "deep_archive" | "full_dossier"): string[] {
  const override =
    tier === "full_dossier"
      ? process.env.OPENAI_FULL_DOSSIER_MODEL?.trim()
      : process.env.OPENAI_DEEP_ARCHIVE_MODEL?.trim();

  // VPS-optimized frontier lineup (benchmarked live with web_search):
  // - €5 (deep_archive): gpt-5.1 (low reasoning, ~30-40s, ~5 searches, ~€0.08)
  // - €15 (full_dossier): gpt-5.4 (low reasoning, ~70-90s, ~15-17 searches, ~€0.35)
  const defaults =
    tier === "full_dossier"
      ? ["gpt-5.4", "gpt-5.2", "gpt-5.1", "gpt-4.1"]
      : ["gpt-5.1", "gpt-5.2", "gpt-4.1-mini"];

  return Array.from(new Set([override, ...defaults].filter(Boolean) as string[]));
}

/**
 * Runs live web-grounded research via OpenAI Responses API (/v1/responses + web_search tool).
 * - €5 tier (deep_archive): gpt-5.1 + web_search (reasoning: low, ~30-40s, ~€0.08)
 * - €15 tier (full_dossier): gpt-5.4 + web_search (reasoning: low, ~70-90s, ~15-17 searches, ~€0.35)
 */
export async function callOpenAiWebResearch(options: {
  tier: "deep_archive" | "full_dossier";
  instructions: string;
  input: string;
  timeoutMs?: number;
}): Promise<OpenAiWebResearchResult | null> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) return null;

  const models = resolveModelChain(options.tier);
  const effort: OpenAiReasoningEffort = "low";
  const searchContextSize = "medium";
  const timeoutMs =
    options.timeoutMs ?? (options.tier === "full_dossier" ? 180_000 : 120_000);
  const mode = options.tier === "full_dossier" ? "legal" : "archive";

  let lastStatus: number | undefined;
  let lastError: unknown;
  let lastDetail: string | undefined;
  let lastModel: string | undefined;

  for (const model of models) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const payload: Record<string, unknown> = {
        model,
        instructions: options.instructions,
        input: options.input,
        tools: [
          {
            type: "web_search",
            search_context_size: searchContextSize,
          },
        ],
        include: ["web_search_call.action.sources"],
      };

      if (isReasoningModel(model)) {
        payload.reasoning = { effort };
      } else {
        payload.temperature = 0.2;
      }

      const res = await fetch(OPENAI_RESPONSES_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        cache: "no-store",
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (!res.ok) {
        const errBody = await res.text().catch(() => "");
        lastStatus = res.status;
        lastDetail = errBody.slice(0, 220) || `HTTP ${res.status}`;
        lastModel = model;
        // Try next model on model-unavailable / rate-limit / server errors
        if (
          res.status === 400 ||
          res.status === 403 ||
          res.status === 404 ||
          res.status === 429 ||
          res.status >= 500
        ) {
          reportApiFailure({
            provider: "openai",
            operation: `web_research_${options.tier}`,
            statusCode: res.status,
            model,
            detail: lastDetail,
            tier: options.tier,
            severity: res.status === 429 || res.status === 403 ? "error" : "warning",
            fallbackUsed: true,
          });
          continue;
        }
        reportApiFailure({
          provider: "openai",
          operation: `web_research_${options.tier}`,
          statusCode: res.status,
          model,
          detail: lastDetail,
          tier: options.tier,
          severity: "error",
          fallbackUsed: false,
        });
        return null;
      }

      const data = (await res.json()) as RawOpenAiResponse;
      const text = extractResponseText(data);
      if (!text) {
        lastDetail = "Empty output_text from OpenAI";
        lastModel = model;
        continue;
      }

      const { citations, webSearchCalls } = extractCitationsAndSearchCount(data);
      const usage: OpenAiUsageSummary = {
        inputTokens: data.usage?.input_tokens ?? 0,
        outputTokens: data.usage?.output_tokens ?? 0,
        webSearchCalls,
      };

      console.log("OpenAI web research completed:", {
        tier: options.tier,
        model,
        effort: isReasoningModel(model) ? effort : "none",
        citationsCount: citations.length,
        ...usage,
      });

      return {
        text,
        citations,
        modelUsed: formatModelDisplayName(model, mode),
        rawModel: model,
        usage,
      };
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
      lastModel = model;
      reportApiFailure({
        provider: "openai",
        operation: `web_research_${options.tier}`,
        model,
        error: err,
        tier: options.tier,
        severity: "warning",
        fallbackUsed: true,
      });
      continue;
    }
  }

  reportApiFailure({
    provider: "openai",
    operation: `web_research_${options.tier}_exhausted`,
    statusCode: lastStatus,
    model: lastModel ?? models[0],
    error: lastError,
    detail: lastDetail ?? "All OpenAI models failed for web research",
    tier: options.tier,
    severity: "error",
    fallbackUsed: false,
    throttleMs: 0,
  });

  return null;
}

/**
 * Fallback structured JSON synthesis via OpenAI Responses API when Gemini Free Tier is unavailable or throttled.
 */
export async function callOpenAiJsonFallback<T>(
  prompt: string,
  attachments: UserAttachmentPayload[] = [],
  timeoutMs = 45_000
): Promise<T | null> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) return null;

  const models = ["gpt-5.1", "gpt-4.1-mini"];

  const contentParts: Array<Record<string, unknown>> = [
    { type: "input_text", text: prompt },
  ];

  for (const att of attachments) {
    if (att.mimeType === "application/pdf") {
      contentParts.push({
        type: "input_file",
        filename: att.name,
        file_data: `data:application/pdf;base64,${att.dataBase64}`,
      });
    } else if (att.mimeType.startsWith("image/")) {
      contentParts.push({
        type: "input_image",
        image_url: `data:${att.mimeType};base64,${att.dataBase64}`,
      });
    }
  }

  let lastStatus: number | undefined;
  let lastError: unknown;
  let lastDetail: string | undefined;
  let lastModel: string | undefined;

  for (const model of models) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const payload: Record<string, unknown> = {
        model,
        input: [{ role: "user", content: contentParts }],
        text: { format: { type: "json_object" } },
      };

      if (isReasoningModel(model)) {
        payload.reasoning = { effort: model.startsWith("gpt-5.1") ? "none" : "low" };
      } else {
        payload.temperature = 0.2;
      }

      const res = await fetch(OPENAI_RESPONSES_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        cache: "no-store",
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (!res.ok) {
        const errBody = await res.text().catch(() => "");
        lastStatus = res.status;
        lastDetail = errBody.slice(0, 220) || `HTTP ${res.status}`;
        lastModel = model;
        continue;
      }

      const data = (await res.json()) as RawOpenAiResponse;
      const text = extractResponseText(data);
      if (!text) {
        lastDetail = "Empty output_text from OpenAI JSON fallback";
        lastModel = model;
        continue;
      }
      return JSON.parse(stripJsonFences(text)) as T;
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
      lastModel = model;
      continue;
    }
  }

  reportApiFailure({
    provider: "openai",
    operation: "json_fallback_exhausted",
    statusCode: lastStatus,
    model: lastModel ?? models[0],
    error: lastError,
    detail: lastDetail ?? "All OpenAI models failed for JSON fallback",
    severity: "error",
    fallbackUsed: false,
  });

  return null;
}
