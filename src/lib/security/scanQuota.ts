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
import type { LavaCurrency } from "@/lib/payments/lavaClient";

export const DEVICE_COOKIE_NAME = "rr_uid";
export const SCAN_PASS_COOKIE_NAME = "rr_scan_pass";

const BURST_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const BURST_LIMIT = 2; // free: max 2 unique scans per 10 minutes
const PAID_BURST_LIMIT = 8; // Scan Pass: max 8 unique scans per 10 minutes
const EXAMPLE_BURST_LIMIT = 6; // generous burst cap for built-in example demo clicks

const DAILY_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours
export const DAILY_FREE_SCAN_LIMIT = 2; // max 2 unique free scans per 24 hours per IP & device
export const PAID_DAILY_SCAN_LIMIT = 20; // Scan Pass: up to 20 unique scans per 24 hours
export const SCAN_PASS_DURATION_DAYS = 7;
export const SCAN_PASS_DURATION_MS =
  SCAN_PASS_DURATION_DAYS * 24 * 60 * 60 * 1000;
export const SCAN_PASS_PRICE_EUR = 5;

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

export interface PaidPassEntry {
  deviceId: string;
  contractId: string;
  dailyLimit: number;
  grantedAt: number;
  expiresAt: number;
}

export interface ScanPassOrderEntry {
  contractId: string;
  deviceId: string;
  ip: string;
  email: string;
  currency: LavaCurrency;
  locale: Locale;
  amountEur: number;
  status: "pending" | "paid" | "failed";
  createdAt: number;
  paidAt?: number;
  expiresAt?: number;
}

interface PersistedQuotaState {
  version: 1;
  globalDay: string;
  globalCount: number;
  windows: Record<string, QuotaWindow>;
  ownerTrees: Record<string, OwnerTreeEntry>;
  lastScans: Record<string, LastScanEntry>;
  paidPasses: Record<string, PaidPassEntry>;
  scanPassOrders: Record<string, ScanPassOrderEntry>;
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

export interface ActiveScanPass {
  deviceId: string;
  contractId: string;
  dailyLimit: number;
  expiresAt: number;
}

export interface FreeScanQuotaDecision {
  allowed: boolean;
  code?: FreeScanLimitCode;
  retryAfterSec?: number;
  limit?: number;
  remainingDaily?: number;
  lastScanId?: string;
  isPaidPass?: boolean;
  passExpiresAt?: number;
}

export interface ScanPassStatusSnapshot {
  active: boolean;
  dailyLimit: number;
  usedToday: number;
  remainingDaily: number;
  expiresAt?: number;
  contractId?: string;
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

function signScanPassPayload(
  deviceId: string,
  expiresAt: number,
  contractId: string
): string {
  const mac = crypto
    .createHmac("sha256", getSigningSecret())
    .update(`scan_pass:${deviceId}:${expiresAt}:${contractId}`)
    .digest("hex")
    .slice(0, 24);
  return `${deviceId}.${expiresAt}.${contractId}.${mac}`;
}

function verifySignedScanPassCookie(raw: string): ActiveScanPass | null {
  const parts = raw.trim().split(".");
  if (parts.length !== 4) return null;
  const [deviceId, expiresAtStr, contractId, mac] = parts;
  if (
    !/^[a-f0-9]{24,32}$/i.test(deviceId) ||
    !/^\d{13}$/.test(expiresAtStr) ||
    !/^[a-zA-Z0-9_-]{8,80}$/.test(contractId) ||
    !/^[a-f0-9]{24}$/i.test(mac)
  ) {
    return null;
  }
  const expiresAt = Number.parseInt(expiresAtStr, 10);
  if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
    return null;
  }
  const expectedMac = signScanPassPayload(
    deviceId,
    expiresAt,
    contractId
  ).split(".")[3];
  const a = Buffer.from(mac, "utf8");
  const b = Buffer.from(expectedMac, "utf8");
  if (a.length !== b.length) return null;
  if (!crypto.timingSafeEqual(a, b)) return null;

  return {
    deviceId,
    contractId,
    dailyLimit: PAID_DAILY_SCAN_LIMIT,
    expiresAt,
  };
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
      try {
        map.set(name, decodeURIComponent(val));
      } catch {
        map.set(name, val);
      }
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

export function buildScanPassCookieHeader(params: {
  deviceId: string;
  expiresAt: number;
  contractId: string;
}): string {
  const isProd = process.env.NODE_ENV === "production";
  const maxAge = Math.max(60, Math.ceil((params.expiresAt - Date.now()) / 1000));
  const signed = signScanPassPayload(
    params.deviceId,
    params.expiresAt,
    params.contractId
  );
  const parts = [
    `${SCAN_PASS_COOKIE_NAME}=${encodeURIComponent(signed)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${maxAge}`,
  ];
  if (isProd) parts.push("Secure");
  return parts.join("; ");
}

export function resolveActiveScanPass(
  req: Request,
  deviceId: string
): ActiveScanPass | null {
  const now = Date.now();
  const state = getQuotaState();
  const stored = state.paidPasses[`dev:${deviceId}`];
  let best: ActiveScanPass | null =
    stored && stored.expiresAt > now
      ? {
          deviceId: stored.deviceId || deviceId,
          contractId: stored.contractId,
          dailyLimit: stored.dailyLimit || PAID_DAILY_SCAN_LIMIT,
          expiresAt: stored.expiresAt,
        }
      : null;

  const cookies = parseCookieHeader(req.headers.get("cookie"));
  const passRaw = cookies.get(SCAN_PASS_COOKIE_NAME);
  if (passRaw) {
    const fromCookie = verifySignedScanPassCookie(passRaw);
    if (fromCookie && (!best || fromCookie.expiresAt > best.expiresAt)) {
      best = fromCookie;
    }
  }

  return best;
}

function createEmptyState(now = Date.now()): PersistedQuotaState {
  return {
    version: 1,
    globalDay: getTodayUtcKey(now),
    globalCount: 0,
    windows: {},
    ownerTrees: {},
    lastScans: {},
    paidPasses: {},
    scanPassOrders: {},
  };
}

function loadStateFromDisk(): PersistedQuotaState {
  const filePath = getStateFilePath();
  try {
    if (!fs.existsSync(/*turbopackIgnore: true*/ filePath)) {
      return createEmptyState();
    }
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
        paidPasses: parsed.paidPasses ?? {},
        scanPassOrders: parsed.scanPassOrders ?? {},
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

  for (const [k, entry] of Object.entries(state.paidPasses)) {
    if (entry.expiresAt <= now) {
      delete state.paidPasses[k];
    }
  }

  const orderCutoff = now - 30 * DAILY_WINDOW_MS;
  for (const [k, entry] of Object.entries(state.scanPassOrders)) {
    if (entry.createdAt <= orderCutoff) {
      delete state.scanPassOrders[k];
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
  trimRecord(state.paidPasses);
  trimRecord(state.scanPassOrders);
}

function writeStateToDiskNow(state: PersistedQuotaState) {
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
}

function schedulePersist(immediate = false) {
  const state = globalForQuota.__rootsRadarQuotaState;
  if (!state) return;

  if (immediate) {
    if (globalForQuota.__rootsRadarQuotaFlushTimer) {
      clearTimeout(globalForQuota.__rootsRadarQuotaFlushTimer);
      globalForQuota.__rootsRadarQuotaFlushTimer = undefined;
    }
    writeStateToDiskNow(state);
    return;
  }

  if (globalForQuota.__rootsRadarQuotaFlushTimer) return;
  globalForQuota.__rootsRadarQuotaFlushTimer = setTimeout(() => {
    globalForQuota.__rootsRadarQuotaFlushTimer = undefined;
    const latest = globalForQuota.__rootsRadarQuotaState;
    if (!latest) return;
    writeStateToDiskNow(latest);
  }, 800);
}

function getTreeResultCache(): Map<string, CachedTreeScanResult> {
  if (!globalForQuota.__rootsRadarTreeResultCache) {
    globalForQuota.__rootsRadarTreeResultCache = new Map();
  }
  return globalForQuota.__rootsRadarTreeResultCache;
}

export function savePendingScanPassOrder(
  order: Omit<ScanPassOrderEntry, "status" | "createdAt">
): ScanPassOrderEntry {
  const now = Date.now();
  const state = getQuotaState();
  pruneState(state, now);

  const full: ScanPassOrderEntry = {
    ...order,
    status: "pending",
    createdAt: now,
  };
  state.scanPassOrders[order.contractId] = full;
  schedulePersist(true);
  return full;
}

export function getScanPassOrder(
  contractId: string
): ScanPassOrderEntry | undefined {
  const state = getQuotaState();
  return state.scanPassOrders[contractId];
}

export function isScanPassOrder(contractId: string): boolean {
  return Boolean(getScanPassOrder(contractId));
}

export function markScanPassOrderFailed(contractId: string): boolean {
  const state = getQuotaState();
  const existing = state.scanPassOrders[contractId];
  if (!existing || existing.status !== "pending") return false;
  existing.status = "failed";
  schedulePersist(true);
  return true;
}

export function activateScanPassForOrder(
  contractId: string,
  overrideDeviceId?: string
): {
  activated: boolean;
  alreadyPaid: boolean;
  order?: ScanPassOrderEntry;
  expiresAt?: number;
} {
  const now = Date.now();
  const state = getQuotaState();
  pruneState(state, now);

  const order = state.scanPassOrders[contractId];
  if (!order) {
    return { activated: false, alreadyPaid: false };
  }

  if (order.status === "failed") {
    return { activated: false, alreadyPaid: false, order };
  }

  const deviceIds = new Set<string>([order.deviceId]);
  if (overrideDeviceId && overrideDeviceId.trim()) {
    deviceIds.add(overrideDeviceId.trim());
  }

  if (order.status === "paid") {
    const expiresAt =
      order.expiresAt && order.expiresAt > now
        ? order.expiresAt
        : now + SCAN_PASS_DURATION_MS;
    for (const devId of deviceIds) {
      const existing = state.paidPasses[`dev:${devId}`];
      if (!existing || existing.expiresAt < expiresAt) {
        state.paidPasses[`dev:${devId}`] = {
          deviceId: order.deviceId,
          contractId: order.contractId,
          dailyLimit: PAID_DAILY_SCAN_LIMIT,
          grantedAt: order.paidAt ?? now,
          expiresAt,
        };
      }
    }
    schedulePersist(true);
    return { activated: true, alreadyPaid: true, order, expiresAt };
  }

  let baseExpiry = now;
  for (const devId of deviceIds) {
    const current = state.paidPasses[`dev:${devId}`];
    if (current && current.expiresAt > baseExpiry) {
      baseExpiry = current.expiresAt;
    }
  }
  const expiresAt = baseExpiry + SCAN_PASS_DURATION_MS;

  order.status = "paid";
  order.paidAt = now;
  order.expiresAt = expiresAt;

  for (const devId of deviceIds) {
    state.paidPasses[`dev:${devId}`] = {
      deviceId: order.deviceId,
      contractId: order.contractId,
      dailyLimit: PAID_DAILY_SCAN_LIMIT,
      grantedAt: now,
      expiresAt,
    };
  }

  schedulePersist(true);
  return { activated: true, alreadyPaid: false, order, expiresAt };
}

export function getScanPassStatus(params: {
  req: Request;
  deviceId: string;
}): ScanPassStatusSnapshot {
  const now = Date.now();
  const state = getQuotaState();
  pruneState(state, now);

  const pass = resolveActiveScanPass(params.req, params.deviceId);
  const dailyCutoff = now - DAILY_WINDOW_MS;

  if (!pass) {
    const devTs = (state.windows[`dev:${params.deviceId}`]?.timestamps ?? []).filter(
      (ts) => ts > dailyCutoff
    );
    return {
      active: false,
      dailyLimit: DAILY_FREE_SCAN_LIMIT,
      usedToday: devTs.length,
      remainingDaily: Math.max(0, DAILY_FREE_SCAN_LIMIT - devTs.length),
    };
  }

  const keys = Array.from(
    new Set([`dev:${pass.deviceId}`, `dev:${params.deviceId}`])
  );
  let maxUsed = 0;
  for (const key of keys) {
    const dailyTs = (state.windows[key]?.timestamps ?? []).filter(
      (ts) => ts > dailyCutoff
    );
    maxUsed = Math.max(maxUsed, dailyTs.length);
  }

  return {
    active: true,
    dailyLimit: pass.dailyLimit,
    usedToday: maxUsed,
    remainingDaily: Math.max(0, pass.dailyLimit - maxUsed),
    expiresAt: pass.expiresAt,
    contractId: pass.contractId,
  };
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
 * Checks daily per-IP + per-device cookie (24h, max 2 free / max 20 paid Scan Pass),
 * burst cap (10m), and global daily circuit breaker (default 300/day) BEFORE calling paid APIs.
 */
export function checkFreeScanQuota(params: {
  ip: string;
  deviceId: string;
  isExample: boolean;
  isCacheHit: boolean;
  paidPass?: ActiveScanPass | null;
}): FreeScanQuotaDecision {
  const now = Date.now();
  const state = getQuotaState();
  pruneState(state, now);

  const paidPass = params.paidPass ?? null;
  const isPaidPass = Boolean(paidPass);
  const dailyLimit = paidPass?.dailyLimit ?? DAILY_FREE_SCAN_LIMIT;
  const lastScanId = getLastScanForOwner(state, params.ip, params.deviceId);

  // Paid Scan Pass holders are tracked by their signed pass deviceId (never blocked by the 2/day free IP limit).
  const keys = paidPass
    ? Array.from(new Set([`dev:${paidPass.deviceId}`, `dev:${params.deviceId}`]))
    : [`ip:${params.ip}`, `dev:${params.deviceId}`];

  // Example tree on warm cache costs €0 in external APIs — only apply generous burst cap
  const isFreeExampleCache = params.isExample && params.isCacheHit;

  // 1. Daily limit check FIRST so free users hitting their 3rd scan immediately get DAILY_FREE_LIMIT_REACHED
  let maxUsed = 0;
  if (!isFreeExampleCache) {
    const dailyCutoff = now - DAILY_WINDOW_MS;
    for (const key of keys) {
      const dailyTs = (state.windows[key]?.timestamps ?? []).filter(
        (ts) => ts > dailyCutoff
      );
      maxUsed = Math.max(maxUsed, dailyTs.length);
      if (dailyTs.length >= dailyLimit) {
        const oldest = dailyTs[0];
        const retryAfterSec = Math.max(
          60,
          Math.ceil((oldest + DAILY_WINDOW_MS - now) / 1000)
        );
        return {
          allowed: false,
          code: "DAILY_FREE_LIMIT_REACHED",
          limit: dailyLimit,
          retryAfterSec,
          remainingDaily: 0,
          lastScanId,
          isPaidPass,
          passExpiresAt: paidPass?.expiresAt,
        };
      }
    }
  }

  // 2. Burst check (protects Supabase & live APIs from rapid automated bursts)
  const burstLimit = params.isExample
    ? EXAMPLE_BURST_LIMIT
    : isPaidPass
      ? PAID_BURST_LIMIT
      : BURST_LIMIT;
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
        isPaidPass,
        passExpiresAt: paidPass?.expiresAt,
      };
    }
  }

  if (isFreeExampleCache) {
    return {
      allowed: true,
      remainingDaily: dailyLimit,
      lastScanId,
      isPaidPass,
      passExpiresAt: paidPass?.expiresAt,
    };
  }

  // 3. Global daily circuit breaker (protects Serper budget even against distributed proxies; paid pass gets generous headroom)
  if (!params.isCacheHit && !isPaidPass) {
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
        isPaidPass: false,
      };
    }
  }

  return {
    allowed: true,
    remainingDaily: Math.max(0, dailyLimit - maxUsed - 1),
    lastScanId,
    isPaidPass,
    passExpiresAt: paidPass?.expiresAt,
  };
}

/**
 * Records a completed scan against IP + device quota, owner-tree dedup map, and global daily count.
 */
export function recordFreeScanUsage(params: {
  ip: string;
  deviceId: string;
  treeHash: string;
  scanId: string;
  isExample: boolean;
  wasCacheHit: boolean;
  paidPass?: ActiveScanPass | null;
}): void {
  const now = Date.now();
  const state = getQuotaState();
  pruneState(state, now);

  const shouldCountAgainstDaily = !(params.isExample && params.wasCacheHit);
  if (shouldCountAgainstDaily) {
    const targetKeys = params.paidPass
      ? Array.from(
          new Set([
            `dev:${params.paidPass.deviceId}`,
            `dev:${params.deviceId}`,
          ])
        )
      : [`ip:${params.ip}`, `dev:${params.deviceId}`];

    for (const key of targetKeys) {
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
