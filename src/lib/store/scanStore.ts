import type { FullScanPayload, RedactedPreview, ScanTeaser } from "@/lib/types";

export interface StoredScan {
  scanId: string;
  hasInterestingFindings: boolean;
  unlocked: boolean;
  teaser: ScanTeaser;
  redactedPreview: RedactedPreview | null;
  fullPayload: FullScanPayload;
  createdAt: number;
}

const TTL_MS = 1000 * 60 * 60; // 1 hour

const globalForStore = globalThis as unknown as {
  __rootsRadarScanStore?: Map<string, StoredScan>;
};

function getMap(): Map<string, StoredScan> {
  if (!globalForStore.__rootsRadarScanStore) {
    globalForStore.__rootsRadarScanStore = new Map<string, StoredScan>();
  }
  return globalForStore.__rootsRadarScanStore;
}

export function saveScan(entry: StoredScan): void {
  const store = getMap();
  const now = Date.now();
  for (const [key, val] of store.entries()) {
    if (now - val.createdAt > TTL_MS) {
      store.delete(key);
    }
  }
  store.set(entry.scanId, entry);
}

export function getScan(scanId: string): StoredScan | undefined {
  const store = getMap();
  const entry = store.get(scanId);
  if (!entry) return undefined;
  if (Date.now() - entry.createdAt > TTL_MS) {
    store.delete(scanId);
    return undefined;
  }
  return entry;
}

export function markScanUnlocked(scanId: string): StoredScan | undefined {
  const entry = getScan(scanId);
  if (!entry) return undefined;
  entry.unlocked = true;
  return entry;
}
