import type {
  TreeScanFullReport,
  TreeScanTeaser,
} from "@/lib/tree/treeTypes";

export interface StoredTreeScan {
  scanId: string;
  unlocked: boolean;
  teaser: TreeScanTeaser;
  fullReport: TreeScanFullReport;
  createdAt: number;
}

const TTL_MS = 1000 * 60 * 60 * 2; // 2 hours

const globalForTreeStore = globalThis as unknown as {
  __rootsRadarTreeScanStore?: Map<string, StoredTreeScan>;
};

function getMap(): Map<string, StoredTreeScan> {
  if (!globalForTreeStore.__rootsRadarTreeScanStore) {
    globalForTreeStore.__rootsRadarTreeScanStore = new Map<
      string,
      StoredTreeScan
    >();
  }
  return globalForTreeStore.__rootsRadarTreeScanStore;
}

export function saveTreeScan(entry: StoredTreeScan): void {
  const store = getMap();
  const now = Date.now();
  for (const [key, val] of store.entries()) {
    if (now - val.createdAt > TTL_MS) {
      store.delete(key);
    }
  }
  store.set(entry.scanId, entry);
}

export function getTreeScan(scanId: string): StoredTreeScan | undefined {
  const store = getMap();
  const entry = store.get(scanId);
  if (!entry) return undefined;
  if (Date.now() - entry.createdAt > TTL_MS) {
    store.delete(scanId);
    return undefined;
  }
  return entry;
}

export function markTreeScanUnlocked(
  scanId: string
): StoredTreeScan | undefined {
  const entry = getTreeScan(scanId);
  if (!entry) return undefined;
  entry.unlocked = true;
  return entry;
}
