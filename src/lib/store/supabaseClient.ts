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
      console.error(`Supabase RPC ${fnName} failed (${res.status}):`, errText.slice(0, 240));
      return null;
    }

    const text = await res.text();
    if (!text) return null;
    return JSON.parse(text) as T;
  } catch (err) {
    clearTimeout(timer);
    console.error(`Supabase RPC ${fnName} error:`, err);
    return null;
  }
}
