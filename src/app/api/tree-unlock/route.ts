import { NextResponse } from "next/server";
import { triggerDeepResearchJob } from "@/lib/osint/deepResearchRunner";
import { isLavaConfigured } from "@/lib/payments/lavaClient";
import {
  getTreeScan,
  upgradeTreeScanTier,
} from "@/lib/store/treeScanStore";
import {
  getUpgradeDeltaEur,
  TIER_MAX_FILES,
  type PaidReportTier,
  type TreeUnlockApiResponse,
  type UserAttachmentPayload,
  type UserResearchContextInput,
} from "@/lib/tree/treeTypes";

export const maxDuration = 60;

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

const MAX_BASE64_LENGTH = 5_600_000; // ~4 MB binary file

function parseTier(raw: unknown): PaidReportTier {
  if (raw === "deep_archive" || raw === "full_dossier" || raw === "basic") {
    return raw;
  }
  return "basic";
}

function sanitizeAttachments(
  raw: unknown,
  targetTier: PaidReportTier
): UserAttachmentPayload[] {
  const maxFiles = TIER_MAX_FILES[targetTier];
  if (maxFiles <= 0 || !Array.isArray(raw)) return [];

  const clean: UserAttachmentPayload[] = [];
  for (const item of raw) {
    if (clean.length >= maxFiles) break;
    if (!item || typeof item !== "object") continue;
    const obj = item as Partial<UserAttachmentPayload>;
    const mimeType =
      typeof obj.mimeType === "string" ? obj.mimeType.trim().toLowerCase() : "";
    const dataBase64 =
      typeof obj.dataBase64 === "string"
        ? obj.dataBase64.replace(/^data:[^;]+;base64,/, "").trim()
        : "";
    const name =
      typeof obj.name === "string" && obj.name.trim()
        ? obj.name.trim().slice(0, 120)
        : `document-${clean.length + 1}`;

    if (!ALLOWED_MIME_TYPES.has(mimeType)) continue;
    if (!dataBase64 || dataBase64.length > MAX_BASE64_LENGTH) continue;

    clean.push({
      name,
      mimeType,
      dataBase64,
      sizeBytes: typeof obj.sizeBytes === "number" ? obj.sizeBytes : undefined,
    });
  }
  return clean;
}

export async function POST(req: Request) {
  try {
    const demoBypassAllowed = process.env.ALLOW_DEMO_UNLOCK === "true";
    if (isLavaConfigured() && !demoBypassAllowed) {
      return NextResponse.json(
        {
          error:
            "Direct unlock is disabled when payments are active. Use /api/checkout.",
        },
        { status: 402 }
      );
    }

    const body = (await req.json()) as {
      scanId?: string;
      targetTier?: string;
      email?: string;
      userNotes?: string;
      attachments?: unknown;
    };
    const scanId = typeof body.scanId === "string" ? body.scanId.trim() : "";
    const targetTier = parseTier(body.targetTier);
    const email = typeof body.email === "string" ? body.email.trim() : undefined;
    const notes =
      typeof body.userNotes === "string"
        ? body.userNotes.trim().slice(0, 2500)
        : "";
    const attachments = sanitizeAttachments(body.attachments, targetTier);

    if (!scanId) {
      return NextResponse.json(
        { error: "scanId is required." },
        { status: 400 }
      );
    }

    const before = await getTreeScan(scanId, { fresh: true });
    if (!before) {
      return NextResponse.json(
        { error: "Research scan not found. Please run a new scan." },
        { status: 404 }
      );
    }

    const chargedEur = getUpgradeDeltaEur(before.tier, targetTier);
    const entry = await upgradeTreeScanTier(
      scanId,
      targetTier,
      chargedEur,
      email
    );
    if (!entry) {
      return NextResponse.json(
        { error: "Failed to upgrade report tier." },
        { status: 500 }
      );
    }

    const userContext: UserResearchContextInput | undefined =
      notes || attachments.length > 0 ? { notes, attachments } : undefined;

    // Kick off asynchronous Vision OCR + Perplexity / Gemini Deep Research for 10 € & 20 € tiers
    if (targetTier === "deep_archive" || targetTier === "full_dossier") {
      await triggerDeepResearchJob(scanId, targetTier, userContext);
    }

    const updated = (await getTreeScan(scanId)) ?? entry;

    const response: TreeUnlockApiResponse = {
      scanId: updated.scanId,
      tier: updated.tier === "locked" ? "basic" : updated.tier,
      unlocked: true,
      chargedEur,
      fullReport: updated.fullReport,
      deepJob: updated.deepJob,
      deepArchiveAddon: updated.deepArchiveAddon,
      fullDossierAddon: updated.fullDossierAddon,
    };

    return NextResponse.json(response);
  } catch (err) {
    console.error("Tree unlock route error:", err);
    return NextResponse.json(
      { error: "Failed to unlock tree research report." },
      { status: 500 }
    );
  }
}
