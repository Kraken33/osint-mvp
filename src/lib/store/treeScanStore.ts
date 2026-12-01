import type {
  DeepArchiveAddon,
  DeepResearchJobState,
  FamilyTreeState,
  FullDossierAddon,
  PaidReportTier,
  ReportTier,
  TreeScanFullReport,
  TreeScanTeaser,
} from "@/lib/tree/treeTypes";
import { TIER_RANK } from "@/lib/tree/treeTypes";
import type { Locale } from "@/lib/types";

export interface StoredTreeScan {
  scanId: string;
  tree: FamilyTreeState;
  locale: Locale;
  tier: ReportTier;
  unlocked: boolean;
  email?: string;
  teaser: TreeScanTeaser;
  fullReport: TreeScanFullReport;
  deepJob: DeepResearchJobState;
  deepArchiveAddon?: DeepArchiveAddon;
  fullDossierAddon?: FullDossierAddon;
  createdAt: number;
}

const TTL_MS = 1000 * 60 * 60 * 4; // 4 hours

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

export function createIdleDeepJob(): DeepResearchJobState {
  return {
    status: "idle",
    targetTier: null,
    progress: 0,
    stageLabel: "",
  };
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

export function upgradeTreeScanTier(
  scanId: string,
  targetTier: PaidReportTier,
  email?: string
): StoredTreeScan | undefined {
  const entry = getTreeScan(scanId);
  if (!entry) return undefined;
  entry.unlocked = true;
  if (TIER_RANK[targetTier] > TIER_RANK[entry.tier]) {
    entry.tier = targetTier;
  }
  if (email && email.trim()) {
    entry.email = email.trim();
  }
  return entry;
}

export function updateTreeScanDeepJob(
  scanId: string,
  patch: Partial<DeepResearchJobState>
): StoredTreeScan | undefined {
  const entry = getTreeScan(scanId);
  if (!entry) return undefined;
  entry.deepJob = {
    ...entry.deepJob,
    ...patch,
  };
  return entry;
}

export function attachDeepArchiveAddon(
  scanId: string,
  addon: DeepArchiveAddon
): StoredTreeScan | undefined {
  const entry = getTreeScan(scanId);
  if (!entry) return undefined;
  entry.deepArchiveAddon = addon;
  return entry;
}

export function attachFullDossierAddon(
  scanId: string,
  addon: FullDossierAddon
): StoredTreeScan | undefined {
  const entry = getTreeScan(scanId);
  if (!entry) return undefined;
  entry.fullDossierAddon = addon;
  return entry;
}
