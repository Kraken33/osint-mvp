import { setBoundedMapEntry } from "@/lib/security/requestValidation";
import { callSupabaseRpc } from "@/lib/store/supabaseClient";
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

interface DbTreeScanRow {
  scan_id: string;
  locale: Locale;
  tier: ReportTier;
  unlocked: boolean;
  email: string | null;
  tree: FamilyTreeState;
  teaser: TreeScanTeaser;
  full_report: TreeScanFullReport;
  deep_job: DeepResearchJobState;
  deep_archive_addon: DeepArchiveAddon | null;
  full_dossier_addon: FullDossierAddon | null;
  created_at: string;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const CACHE_TTL_MS = 1000 * 60 * 60 * 4; // 4 hours in-process L1 cache
const MAX_CACHED_SCANS = 200;

export function sanitizeDeepJobForClient(
  deepJob: DeepResearchJobState
): DeepResearchJobState {
  const { interactionId: _omit, ...safe } = deepJob;
  void _omit;
  return safe;
}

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

function rowToStoredScan(row: DbTreeScanRow): StoredTreeScan {
  return {
    scanId: row.scan_id,
    locale: row.locale === "ru" || row.locale === "uk" ? row.locale : "en",
    tier: row.tier,
    unlocked: Boolean(row.unlocked),
    email: row.email ?? undefined,
    tree: row.tree,
    teaser: row.teaser,
    fullReport: row.full_report,
    deepJob: row.deep_job ?? createIdleDeepJob(),
    deepArchiveAddon: row.deep_archive_addon ?? undefined,
    fullDossierAddon: row.full_dossier_addon ?? undefined,
    createdAt: Date.parse(row.created_at) || Date.now(),
  };
}

export function createIdleDeepJob(): DeepResearchJobState {
  return {
    status: "idle",
    targetTier: null,
    progress: 0,
    stageLabel: "",
  };
}

export async function saveTreeScan(entry: StoredTreeScan): Promise<void> {
  const store = getMap();
  const now = Date.now();
  for (const [key, val] of store.entries()) {
    if (now - val.createdAt > CACHE_TTL_MS) {
      store.delete(key);
    }
  }
  setBoundedMapEntry(store, entry.scanId, entry, MAX_CACHED_SCANS);

  if (UUID_REGEX.test(entry.scanId)) {
    await callSupabaseRpc<DbTreeScanRow>("rpc_save_tree_scan", {
      p_scan_id: entry.scanId,
      p_locale: entry.locale,
      p_tier: entry.tier,
      p_unlocked: entry.unlocked,
      p_tree: entry.tree,
      p_teaser: entry.teaser,
      p_full_report: entry.fullReport,
      p_deep_job: entry.deepJob,
    });
  }
}

export async function getTreeScan(
  scanId: string,
  options?: { fresh?: boolean }
): Promise<StoredTreeScan | undefined> {
  const store = getMap();
  const cached = store.get(scanId);

  if (cached && !options?.fresh) {
    return cached;
  }

  if (UUID_REGEX.test(scanId)) {
    const rows = await callSupabaseRpc<DbTreeScanRow[]>("rpc_get_tree_scan", {
      p_scan_id: scanId,
    });
    const first = Array.isArray(rows) ? rows[0] : undefined;
    if (first) {
      const hydrated = rowToStoredScan(first);
      setBoundedMapEntry(store, scanId, hydrated, MAX_CACHED_SCANS);
      return hydrated;
    }
  }

  return cached;
}

export async function upgradeTreeScanTier(
  scanId: string,
  targetTier: PaidReportTier,
  amountEur: number,
  email?: string
): Promise<StoredTreeScan | undefined> {
  const entry = await getTreeScan(scanId);
  if (!entry) return undefined;

  entry.unlocked = true;
  if (TIER_RANK[targetTier] > TIER_RANK[entry.tier]) {
    entry.tier = targetTier;
  }
  if (email && email.trim()) {
    entry.email = email.trim();
  }
  setBoundedMapEntry(getMap(), scanId, entry, MAX_CACHED_SCANS);

  if (UUID_REGEX.test(scanId)) {
    const rows = await callSupabaseRpc<DbTreeScanRow[]>(
      "rpc_upgrade_tree_scan",
      {
        p_scan_id: scanId,
        p_target_tier: targetTier,
        p_amount_eur: amountEur,
        p_email: email?.trim() || null,
      }
    );
    const updatedRow = Array.isArray(rows) ? rows[0] : undefined;
    if (updatedRow) {
      const hydrated = rowToStoredScan(updatedRow);
      setBoundedMapEntry(getMap(), scanId, hydrated, MAX_CACHED_SCANS);
      return hydrated;
    }
  }

  return entry;
}

export async function updateTreeScanDeepJob(
  scanId: string,
  patch: Partial<DeepResearchJobState>
): Promise<StoredTreeScan | undefined> {
  const entry = await getTreeScan(scanId);
  if (!entry) return undefined;
  entry.deepJob = {
    ...entry.deepJob,
    ...patch,
  };
  setBoundedMapEntry(getMap(), scanId, entry, MAX_CACHED_SCANS);

  if (UUID_REGEX.test(scanId)) {
    await callSupabaseRpc<null>("rpc_update_deep_job", {
      p_scan_id: scanId,
      p_deep_job: entry.deepJob,
    });
  }

  return entry;
}

export async function attachDeepArchiveAddon(
  scanId: string,
  addon: DeepArchiveAddon
): Promise<StoredTreeScan | undefined> {
  const entry = await getTreeScan(scanId);
  if (!entry) return undefined;
  entry.deepArchiveAddon = addon;
  setBoundedMapEntry(getMap(), scanId, entry, MAX_CACHED_SCANS);

  if (UUID_REGEX.test(scanId)) {
    await callSupabaseRpc<null>("rpc_attach_deep_archive", {
      p_scan_id: scanId,
      p_addon: addon,
    });
  }

  return entry;
}

export async function attachFullDossierAddon(
  scanId: string,
  addon: FullDossierAddon
): Promise<StoredTreeScan | undefined> {
  const entry = await getTreeScan(scanId);
  if (!entry) return undefined;
  entry.fullDossierAddon = addon;
  setBoundedMapEntry(getMap(), scanId, entry, MAX_CACHED_SCANS);

  if (UUID_REGEX.test(scanId)) {
    await callSupabaseRpc<null>("rpc_attach_full_dossier", {
      p_scan_id: scanId,
      p_addon: addon,
    });
  }

  return entry;
}

export async function saveTreeScanEmail(
  scanId: string,
  email: string
): Promise<void> {
  const cleanEmail = email.trim();
  if (!cleanEmail) return;

  const store = getMap();
  const cached = store.get(scanId);
  if (cached && !cached.email) {
    cached.email = cleanEmail;
    setBoundedMapEntry(store, scanId, cached, MAX_CACHED_SCANS);
  }

  if (UUID_REGEX.test(scanId)) {
    try {
      await callSupabaseRpc<null>("rpc_save_scan_email", {
        p_scan_id: scanId,
        p_email: cleanEmail,
      });
    } catch (err) {
      // Never block free-report email delivery if migration has not yet been applied
      console.warn("saveTreeScanEmail RPC skipped:", err);
    }
  }
}
