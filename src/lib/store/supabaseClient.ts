import { reportApiFailure } from "@/lib/monitoring/errorTracker";

interface SupabaseConfig {
  url: string;
  apiKey: string;
  rpcSecret: string;
}

export function getSupabaseConfig(): SupabaseConfig | null {
  const url = process.env.SUPABASE_URL?.trim();
  const apiKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.SUPABASE_PUBLISHABLE_KEY?.trim();
  const rpcSecret = process.env.SUPABASE_RPC_SECRET?.trim();

  if (!url || !apiKey || !rpcSecret) {
    return null;
  }

  return {
    url: url.replace(/\/+$/, "").replace(/\/rest\/v1$/i, ""),
    apiKey,
    rpcSecret,
  };
}

export async function callSupabaseRpc<T>(
  fnName: string,
  params: Record<string, unknown>
): Promise<T | null> {
  const cfg = getSupabaseConfig();
  if (!cfg) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(`${cfg.url}/rest/v1/rpc/${fnName}`, {
      method: "POST",
      headers: {
        apikey: cfg.apiKey,
        Authorization: `Bearer ${cfg.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        p_secret: cfg.rpcSecret,
        ...params,
      }),
      cache: "no-store",
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      reportApiFailure({
        provider: "supabase",
        operation: `rpc_${fnName}`,
        statusCode: res.status,
        detail: errText.slice(0, 200) || `HTTP ${res.status}`,
        severity: "error",
        throttleMs: 15_000,
      });
      return null;
    }

    const text = await res.text();
    if (!text) return null;
    return JSON.parse(text) as T;
  } catch (err) {
    clearTimeout(timer);
    reportApiFailure({
      provider: "supabase",
      operation: `rpc_${fnName}`,
      error: err,
      severity: "error",
      throttleMs: 15_000,
    });
    return null;
  }
}
