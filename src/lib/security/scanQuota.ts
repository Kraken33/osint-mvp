import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { setBoundedMapEntry } from "@/lib/security/requestValidation";
import {
  createExampleTree,
  hasPersonAnyName,
  type FamilyTreeState,
  type TreeScanFullReport,
  type TreeScanTeaser,
  type UserIntent,
} from "@/lib/tree/treeTypes";
import type { Locale } from "@/lib/types";

export const DEVICE_COOKIE_NAME = "rr_uid";

const BURST_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const BURST_LIMIT = 2; // max 2 unique free scans per 10 minutes
const EXAMPLE_BURST_LIMIT = 6; // generous burst cap for built-in example demo clicks

const DAILY_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours
export const DAILY_FREE_SCAN_LIMIT = 3; // max 3 unique free scans per 24 hours per IP & device

const TREE_CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const MAX_TREE_CACHE_ITEMS = 300;
const MAX_PERSISTED_KEYS = 8_000;

interface QuotaWindow {
  timestamps: number[];
}

interface OwnerTreeEntry {
  scanId: string;
  expiresAt: number;
}

interface LastScanEntry {
  scanId: string;
  updatedAt: number;
}

interface PersistedQuotaState {
  version: 1;
  globalDay: string;
  globalCount: number;
  windows: Record<string, QuotaWindow>;
  ownerTrees: Record<string, OwnerTreeEntry>;
  lastScans: Record<string, LastScanEntry>;
}

interface CachedTreeScanResult {
  teaser: TreeScanTeaser;
  fullReport: TreeScanFullReport;
  expiresAt: number;
}

export type FreeScanLimitCode =
  | "DAILY_FREE_LIMIT_REACHED"
  | "BURST_LIMIT_REACHED"
  | "GLOBAL_DAILY_CAP_REACHED";

export interface FreeScanQuotaDecision {
  allowed: boolean;
  code?: FreeScanLimitCode;
  retryAfterSec?: number;
  limit?: number;
  remainingDaily?: number;
  lastScanId?: string;
}

export interface DeviceCookieContext {
  deviceId: string;
  signedValue: string;
  hadValidCookie: boolean;
  shouldSetCookie: boolean;
}

const globalForQuota = globalThis as typeof globalThis & {
  __rootsRadarQuotaState?: PersistedQuotaState;
  __rootsRadarQuotaFlushTimer?: ReturnType<typeof setTimeout>;
  __rootsRadarTreeResultCache?: Map<string, CachedTreeScanResult>;
};

function getStateFilePath(): string {
  const custom = process.env.QUOTA_STATE_PATH?.trim();
  if (custom) return custom;
  return path.join(process.cwd(), ".roots-runtime", "quota-state.json");
}

function getGlobalDailyCap(): number {
  const raw = Number.parseInt(process.env.MAX_DAILY_FREE_SCANS ?? "", 10);
  return Number.isFinite(raw) && raw > 0 ? raw : 300;
}

function getTodayUtcKey(now = Date.now()): string {
  return new Date(now).toISOString().slice(0, 10);
}

function getSigningSecret(): string {
  return (
    process.env.SUPABASE_RPC_SECRET?.trim() ||
    process.env.LAVA_WEBHOOK_SECRET?.trim() ||
    "roots-radar-local-dev-device-secret"
  );
}

function signDeviceId(deviceId: string): string {
  const mac = crypto
    .createHmac("sha256", getSigningSecret())
    .update(deviceId)
    .digest("hex")
    .slice(0, 24);
  return `${deviceId}.${mac}`;
}

function verifySignedDeviceCookie(raw: string): string | null {
  const parts = raw.trim().split(".");
  if (parts.length !== 2) return null;
  const [deviceId, mac] = parts;
  if (!/^[a-f0-9]{24,32}$/i.test(deviceId) || !/^[a-f0-9]{24}$/i.test(mac)) {
    return null;
  }
  const expected = signDeviceId(deviceId).split(".")[1];
  const a = Buffer.from(mac, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return null;
  return crypto.timingSafeEqual(a, b) ? deviceId : null;
}

function parseCookieHeader(cookieHeader: string | null): Map<string, string> {
  const map = new Map<string, string>();
  if (!cookieHeader) return map;
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const name = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (name && val) {
      map.set(name, decodeURIComponent(val));
    }
  }
  return map;
}

export function resolveDeviceCookie(req: Request): DeviceCookieContext {
  const cookies = parseCookieHeader(req.headers.get("cookie"));
  const existingRaw = cookies.get(DEVICE_COOKIE_NAME);
  if (existingRaw) {
    const verified = verifySignedDeviceCookie(existingRaw);
    if (verified) {
      return {
        deviceId: verified,
        signedValue: existingRaw,
        hadValidCookie: true,
        shouldSetCookie: false,
      };
    }
  }

  const deviceId = crypto.randomBytes(16).toString("hex");
  return {
    deviceId,
    signedValue: signDeviceId(deviceId),
    hadValidCookie: false,
    shouldSetCookie: true,
  };
}

export function buildDeviceCookieHeader(signedValue: string): string {
  const isProd = process.env.NODE_ENV === "production";
  const parts = [
    `${DEVICE_COOKIE_NAME}=${encodeURIComponent(signedValue)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=2592000", // 30 days
  ];
  if (isProd) parts.push("Secure");
  return parts.join("; ");
}

function createEmptyState(now = Date.now()): PersistedQuotaState {
  return {
    version: 1,
    globalDay: getTodayUtcKey(now),
    globalCount: 0,
    windows: {},
    ownerTrees: {},
    lastScans: {},
  };
}

function loadStateFromDisk(): PersistedQuotaState {
  const filePath = getStateFilePath();
  try {
    if (!fs.existsSync(/*turbopackIgnore: true*/ filePath)) return createEmptyState();
    const raw = fs.readFileSync(/*turbopackIgnore: true*/ filePath, "utf8");
    const parsed = JSON.parse(raw) as Partial<PersistedQuotaState>;
    if (parsed && parsed.version === 1 && typeof parsed.windows === "object") {
      return {
        version: 1,
        globalDay:
          typeof parsed.globalDay === "string"
            ? parsed.globalDay
            : getTodayUtcKey(),
        globalCount:
          typeof parsed.globalCount === "number" ? parsed.globalCount : 0,
        windows: parsed.windows ?? {},
        ownerTrees: parsed.ownerTrees ?? {},
        lastScans: parsed.lastScans ?? {},
      };
    }
  } catch (err) {
    console.warn("Could not load quota state from disk, starting fresh:", err);
  }
  return createEmptyState();
}

function getQuotaState(): PersistedQuotaState {
  if (!globalForQuota.__rootsRadarQuotaState) {
    globalForQuota.__rootsRadarQuotaState = loadStateFromDisk();
  }
  return globalForQuota.__rootsRadarQuotaState;
}

function pruneState(state: PersistedQuotaState, now: number) {
  const cutoff24h = now - DAILY_WINDOW_MS;
  const today = getTodayUtcKey(now);
  if (state.globalDay !== today) {
    state.globalDay = today;
    state.globalCount = 0;
  }

  for (const [k, win] of Object.entries(state.windows)) {
    const fresh = (win.timestamps ?? []).filter((ts) => ts > cutoff24h);
    if (fresh.length === 0) {
      delete state.windows[k];
    } else {
      win.timestamps = fresh;
    }
  }

  for (const [k, entry] of Object.entries(state.ownerTrees)) {
    if (entry.expiresAt <= now) {
      delete state.ownerTrees[k];
    }
  }

  const lastCutoff = now - 7 * DAILY_WINDOW_MS;
  for (const [k, entry] of Object.entries(state.lastScans)) {
    if (entry.updatedAt <= lastCutoff) {
      delete state.lastScans[k];
    }
  }

  // Hard cap object sizes to keep RAM and disk tiny
  const trimRecord = (rec: Record<string, unknown>) => {
    const keys = Object.keys(rec);
    if (keys.length <= MAX_PERSISTED_KEYS) return;
    for (const k of keys.slice(0, keys.length - MAX_PERSISTED_KEYS)) {
      delete rec[k];
    }
  };
  trimRecord(state.windows);
  trimRecord(state.ownerTrees);
  trimRecord(state.lastScans);
}

function schedulePersist() {
  if (globalForQuota.__rootsRadarQuotaFlushTimer) return;
  globalForQuota.__rootsRadarQuotaFlushTimer = setTimeout(() => {
    globalForQuota.__rootsRadarQuotaFlushTimer = undefined;
    const state = globalForQuota.__rootsRadarQuotaState;
    if (!state) return;
    try {
      const filePath = getStateFilePath();
      const dir = path.dirname(filePath);
      fs.mkdirSync(dir, { recursive: true });
      const tmpPath = `${filePath}.tmp`;
      fs.writeFileSync(tmpPath, JSON.stringify(state), { mode: 0o600 });
      fs.renameSync(tmpPath, filePath);
    } catch (err) {
      console.warn("Failed to persist quota state:", err);
    }
  }, 800);
}

function getTreeResultCache(): Map<string, CachedTreeScanResult> {
  if (!globalForQuota.__rootsRadarTreeResultCache) {
    globalForQuota.__rootsRadarTreeResultCache = new Map();
  }
  return globalForQuota.__rootsRadarTreeResultCache;
}

/**
 * Deterministic hash of the normalized family tree + locale + intent for 24h caching & duplicate detection.
 */
export function computeTreeHash(
  tree: FamilyTreeState,
  locale: Locale,
  intent: UserIntent = "citizenship"
): string {
  const normalized = Object.values(tree)
    .filter(hasPersonAnyName)
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((p) => ({
      id: p.id,
      fn: p.firstName.trim().toLowerCase(),
      ln: p.lastName.trim().toLowerCase(),
      mn: p.middleName.trim().toLowerCase(),
      bp: (p.birthPlace ?? "").trim().toLowerCase(),
      by: (p.birthYear ?? "").trim(),
    }));

  return crypto
    .createHash("sha256")
    .update(JSON.stringify({ locale, intent, people: normalized }))
    .digest("hex")
    .slice(0, 32);
}

const EXAMPLE_TREE_HASHES = new Set<string>(
  (["ru", "uk", "en"] as const).flatMap((loc) =>
    (["citizenship", "genealogy"] as const).map((intent) =>
      computeTreeHash(createExampleTree(loc), loc, intent)
    )
  )
);

export function isBuiltInExampleTreeHash(treeHash: string): boolean {
  return EXAMPLE_TREE_HASHES.has(treeHash);
}

export function getCachedTreeScanResult(
  treeHash: string
): { teaser: TreeScanTeaser; fullReport: TreeScanFullReport } | null {
  const cache = getTreeResultCache();
  const hit = cache.get(treeHash);
  if (!hit) return null;
  if (hit.expiresAt <= Date.now()) {
    cache.delete(treeHash);
    return null;
  }
  return { teaser: hit.teaser, fullReport: hit.fullReport };
}

export function setCachedTreeScanResult(
  treeHash: string,
  teaser: TreeScanTeaser,
  fullReport: TreeScanFullReport
): void {
  setBoundedMapEntry(
    getTreeResultCache(),
    treeHash,
    {
      teaser,
      fullReport,
      expiresAt: Date.now() + TREE_CACHE_TTL_MS,
    },
    MAX_TREE_CACHE_ITEMS
  );
}

export function findRecentScanForOwnerTree(
  ip: string,
  deviceId: string,
  treeHash: string
): string | null {
  const now = Date.now();
  const state = getQuotaState();
  const candidates = [`dev:${deviceId}:${treeHash}`, `ip:${ip}:${treeHash}`];
  for (const key of candidates) {
    const hit = state.ownerTrees[key];
    if (hit && hit.expiresAt > now) {
      return hit.scanId;
    }
  }
  return null;
}

function getLastScanForOwner(
  state: PersistedQuotaState,
  ip: string,
  deviceId: string
): string | undefined {
  return (
    state.lastScans[`dev:${deviceId}`]?.scanId ||
    state.lastScans[`ip:${ip}`]?.scanId
  );
}

/**
 * Checks burst (10m), daily per-IP + per-device cookie (24h, max 3),
 * and global daily circuit breaker (default 300/day) BEFORE calling paid APIs.
 */
export function checkFreeScanQuota(params: {
  ip: string;
  deviceId: string;
  isExample: boolean;
  isCacheHit: boolean;
}): FreeScanQuotaDecision {
  const now = Date.now();
  const state = getQuotaState();
  pruneState(state, now);

  const lastScanId = getLastScanForOwner(state, params.ip, params.deviceId);
  const keys = [`ip:${params.ip}`, `dev:${params.deviceId}`];

  // 1. Burst check (applies even to example/cached scans so nobody spams Supabase rows)
  const burstLimit = params.isExample ? EXAMPLE_BURST_LIMIT : BURST_LIMIT;
  const burstCutoff = now - BURST_WINDOW_MS;
  for (const key of keys) {
    const recentBurst = (state.windows[key]?.timestamps ?? []).filter(
      (ts) => ts > burstCutoff
    );
    if (recentBurst.length >= burstLimit) {
      const oldest = recentBurst[0];
      const retryAfterSec = Math.max(
        5,
        Math.ceil((oldest + BURST_WINDOW_MS - now) / 1000)
      );
      return {
        allowed: false,
        code: "BURST_LIMIT_REACHED",
        limit: burstLimit,
        retryAfterSec,
        lastScanId,
      };
    }
  }

  // Example tree or warm tree cache costs €0 in external APIs — don't consume daily user quota
  if (params.isExample && params.isCacheHit) {
    return {
      allowed: true,
      remainingDaily: DAILY_FREE_SCAN_LIMIT,
      lastScanId,
    };
  }

  // 2. Daily per-IP AND per-device cookie limit (3 unique free scans / 24h)
  const dailyCutoff = now - DAILY_WINDOW_MS;
  let maxUsed = 0;
  for (const key of keys) {
    const dailyTs = (state.windows[key]?.timestamps ?? []).filter(
      (ts) => ts > dailyCutoff
    );
    maxUsed = Math.max(maxUsed, dailyTs.length);
    if (dailyTs.length >= DAILY_FREE_SCAN_LIMIT) {
      const oldest = dailyTs[0];
      const retryAfterSec = Math.max(
        60,
        Math.ceil((oldest + DAILY_WINDOW_MS - now) / 1000)
      );
      return {
        allowed: false,
        code: "DAILY_FREE_LIMIT_REACHED",
        limit: DAILY_FREE_SCAN_LIMIT,
        retryAfterSec,
        remainingDaily: 0,
        lastScanId,
      };
    }
  }

  // 3. Global daily circuit breaker (protects Serper budget even against distributed proxies)
  if (!params.isCacheHit) {
    const globalCap = getGlobalDailyCap();
    if (state.globalCount >= globalCap) {
      const nextUtcMidnight = Date.UTC(
        new Date(now).getUTCFullYear(),
        new Date(now).getUTCMonth(),
        new Date(now).getUTCDate() + 1
      );
      return {
        allowed: false,
        code: "GLOBAL_DAILY_CAP_REACHED",
        limit: globalCap,
        retryAfterSec: Math.max(
          60,
          Math.ceil((nextUtcMidnight - now) / 1000)
        ),
        lastScanId,
      };
    }
  }

  return {
    allowed: true,
    remainingDaily: Math.max(0, DAILY_FREE_SCAN_LIMIT - maxUsed - 1),
    lastScanId,
  };
}

/**
 * Records a completed free scan against IP + device quota, owner-tree dedup map, and global daily count.
 */
export function recordFreeScanUsage(params: {
  ip: string;
  deviceId: string;
  treeHash: string;
  scanId: string;
  isExample: boolean;
  wasCacheHit: boolean;
}): void {
  const now = Date.now();
  const state = getQuotaState();
  pruneState(state, now);

  const shouldCountAgainstDaily = !(params.isExample && params.wasCacheHit);
  if (shouldCountAgainstDaily) {
    for (const key of [`ip:${params.ip}`, `dev:${params.deviceId}`]) {
      const win = state.windows[key] ?? { timestamps: [] };
      win.timestamps.push(now);
      state.windows[key] = win;
    }
  }

  if (!params.wasCacheHit) {
    state.globalCount += 1;
  }

  const ownerExpires = now + TREE_CACHE_TTL_MS;
  state.ownerTrees[`dev:${params.deviceId}:${params.treeHash}`] = {
    scanId: params.scanId,
    expiresAt: ownerExpires,
  };
  state.ownerTrees[`ip:${params.ip}:${params.treeHash}`] = {
    scanId: params.scanId,
    expiresAt: ownerExpires,
  };

  state.lastScans[`dev:${params.deviceId}`] = {
    scanId: params.scanId,
    updatedAt: now,
  };
  state.lastScans[`ip:${params.ip}`] = {
    scanId: params.scanId,
    updatedAt: now,
  };

  schedulePersist();
}
