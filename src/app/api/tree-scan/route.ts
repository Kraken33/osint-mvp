import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import {
  reportApiFailure,
  reportServerException,
} from "@/lib/monitoring/errorTracker";
import { runDiyMiniResearch } from "@/lib/osint/miniResearch";
import { getClientIp } from "@/lib/security/rateLimit";
import {
  readJsonBodyWithLimit,
  sanitizeFamilyTreeInput,
} from "@/lib/security/requestValidation";
import {
  buildDeviceCookieHeader,
  checkFreeScanQuota,
  computeTreeHash,
  DAILY_FREE_SCAN_LIMIT,
  findRecentScanForOwnerTree,
  getCachedTreeScanResult,
  isBuiltInExampleTreeHash,
  PAID_DAILY_SCAN_LIMIT,
  recordFreeScanUsage,
  resolveActiveScanPass,
  resolveDeviceCookie,
  SCAN_PASS_DURATION_DAYS,
  SCAN_PASS_PRICE_EUR,
  setCachedTreeScanResult,
  type FreeScanLimitCode,
} from "@/lib/security/scanQuota";
import {
  createIdleDeepJob,
  getTreeScan,
  sanitizeDeepJobForClient,
  saveTreeScan,
  type StoredTreeScan,
} from "@/lib/store/treeScanStore";
import {
  hasPersonAnyName,
  type GenealogyFocus,
  type OnboardingEntryMode,
  type ReportTier,
  type TreeScanApiResponse,
  type UserIntent,
} from "@/lib/tree/treeTypes";
import type { Locale } from "@/lib/types";

export const maxDuration = 60;

const MAX_TREE_SCAN_BODY_BYTES = 32 * 1024; // 32 KB
const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };

function isLocalTestingEnv(): boolean {
  // Strictly allow unlimited scans only in local development (`pnpm dev`),
  // never in production builds (VPS / reverse proxy safe).
  // Set FORCE_QUOTA_IN_DEV=1 locally to test the limit-reached paywall end-to-end.
  if (process.env.FORCE_QUOTA_IN_DEV === "1") return false;
  return process.env.NODE_ENV !== "production";
}

function buildQuotaErrorMessage(
  locale: Locale,
  code: FreeScanLimitCode,
  limit: number,
  isPaidPass = false
): string {
  if (code === "DAILY_FREE_LIMIT_REACHED") {
    if (isPaidPass) {
      if (locale === "ru") {
        return `Вы использовали все ${limit} проверок по расширенному пакету за последние 24 часа. Лимит обновится автоматически через сутки.`;
      }
      if (locale === "uk") {
        return `Ви використали всі ${limit} перевірок за розширеним пакетом за останні 24 години. Ліміт оновиться автоматично через добу.`;
      }
      return `You have used all ${limit} Scan Pass searches for the last 24 hours. Your daily allowance resets automatically tomorrow.`;
    }
    if (locale === "ru") {
      return `Вы использовали ${limit} бесплатных проверки за последние 24 часа. Снимите лимит на ${SCAN_PASS_DURATION_DAYS} дней (до ${PAID_DAILY_SCAN_LIMIT} проверок в день за €${SCAN_PASS_PRICE_EUR}) или вернитесь завтра.`;
    }
    if (locale === "uk") {
      return `Ви використали ${limit} безкоштовні перевірки за останні 24 години. Зніміть ліміт на ${SCAN_PASS_DURATION_DAYS} днів (до ${PAID_DAILY_SCAN_LIMIT} перевірок на день за €${SCAN_PASS_PRICE_EUR}) або поверніться завтра.`;
    }
    return `You have used all ${limit} free scans for the last 24 hours. Unlock up to ${PAID_DAILY_SCAN_LIMIT} scans/day for ${SCAN_PASS_DURATION_DAYS} days (€${SCAN_PASS_PRICE_EUR} one-time), or come back tomorrow.`;
  }

  if (code === "GLOBAL_DAILY_CAP_REACHED") {
    if (locale === "ru") {
      return "Сегодня достигнут пиковый лимит бесплатных проверок. Попробуйте чуть позже или откройте ваш сохранённый отчёт.";
    }
    if (locale === "uk") {
      return "Сьогодні досягнуто піковий ліміт безкоштовних перевірок. Спробуйте пізніше або відкрийте ваш збережений звіт.";
    }
    return "High demand: today's free live-scan capacity has been reached. Please try again later or open your saved report.";
  }

  if (locale === "ru") {
    return "Слишком много проверок подряд. Подождите пару минут перед следующим сканом.";
  }
  if (locale === "uk") {
    return "Занадто багато перевірок поспіль. Зачекайте кілька хвилин перед наступним сканом.";
  }
  return "Too many scans in a short time. Please wait a couple of minutes before trying again.";
}

const VALID_GENEALOGY_FOCUS = new Set<GenealogyFocus>([
  "surname_origin",
  "town_history",
  "relatives",
  "war_archives",
]);

function pickFreeDeepLinks(
  links: StoredTreeScan["fullReport"]["deepLinks"],
  intent: UserIntent | undefined
): StoredTreeScan["fullReport"]["deepLinks"] {
  const targetIds =
    intent === "genealogy"
      ? new Set(["gwar_ww1", "yandex_archive", "openlist_browse"])
      : new Set(["openlist_browse", "pamyat_naroda", "gwar_ww1"]);
  const preferred = links.filter((l) => targetIds.has(l.id));
  return preferred.length > 0 ? preferred.slice(0, 3) : links.slice(0, 3);
}

function buildClientResponseFromStored(
  entry: StoredTreeScan
): TreeScanApiResponse {
  const hasPaidDeepTier =
    entry.tier === "deep_archive" || entry.tier === "full_dossier";

  return {
    scanId: entry.scanId,
    tier: entry.tier === "locked" ? "basic" : entry.tier,
    unlocked: true,
    teaser: entry.teaser,
    deepJob: sanitizeDeepJobForClient(entry.deepJob),
    fullReport: {
      ...entry.fullReport,
      leads: entry.fullReport.leads,
      archiveGuides: hasPaidDeepTier ? entry.fullReport.archiveGuides : [],
      deepLinks: hasPaidDeepTier
        ? entry.fullReport.deepLinks
        : pickFreeDeepLinks(entry.fullReport.deepLinks, entry.teaser.intent),
    },
    ...(hasPaidDeepTier
      ? {
          deepArchiveAddon: entry.deepArchiveAddon,
          fullDossierAddon: entry.fullDossierAddon,
        }
      : {}),
  };
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const device = resolveDeviceCookie(req);

    const responseHeaders = (extra?: Record<string, string>) => {
      const headers: Record<string, string> = {
        ...NO_STORE_HEADERS,
        ...extra,
      };
      if (device.shouldSetCookie) {
        headers["Set-Cookie"] = buildDeviceCookieHeader(device.signedValue);
      }
      return headers;
    };

    const parsedBody = await readJsonBodyWithLimit<{
      tree?: unknown;
      locale?: unknown;
      intent?: unknown;
      entryMode?: unknown;
      knowsBenefits?: unknown;
      genealogyFocus?: unknown;
    }>(req, MAX_TREE_SCAN_BODY_BYTES);

    if (!parsedBody.ok) {
      return NextResponse.json(
        { error: parsedBody.error },
        { status: parsedBody.status, headers: responseHeaders() }
      );
    }

    const body = parsedBody.data;
    const tree = sanitizeFamilyTreeInput(body.tree);
    const locale: Locale =
      body.locale === "ru" || body.locale === "uk" ? body.locale : "en";
    const intent: UserIntent =
      body.intent === "genealogy" ? "genealogy" : "citizenship";
    const entryMode: OnboardingEntryMode | undefined =
      body.entryMode === "quick" ||
      body.entryMode === "wizard" ||
      body.entryMode === "tree"
        ? body.entryMode
        : undefined;
    const knowsBenefits: boolean | undefined =
      typeof body.knowsBenefits === "boolean" ? body.knowsBenefits : undefined;
    const genealogyFocus: GenealogyFocus[] = Array.isArray(body.genealogyFocus)
      ? body.genealogyFocus
          .filter(
            (v): v is GenealogyFocus =>
              typeof v === "string" &&
              VALID_GENEALOGY_FOCUS.has(v as GenealogyFocus)
          )
          .slice(0, 4)
      : [];

    if (!tree) {
      return NextResponse.json(
        { error: "Family tree payload is required." },
        { status: 400, headers: responseHeaders() }
      );
    }

    const filled = Object.values(tree).filter(hasPersonAnyName);
    if (filled.length === 0) {
      return NextResponse.json(
        { error: "Please enter at least one ancestor name or birthplace." },
        { status: 400, headers: responseHeaders() }
      );
    }

    const treeHash = computeTreeHash(tree, locale, intent);
    const isExample = isBuiltInExampleTreeHash(treeHash);

    // 1. Same user submitting the exact same tree within 24h -> return their existing report (€0, no quota burn)
    const existingOwnerScanId = findRecentScanForOwnerTree(
      ip,
      device.deviceId,
      treeHash
    );
    if (existingOwnerScanId) {
      const existingScan = await getTreeScan(existingOwnerScanId);
      if (existingScan) {
        return NextResponse.json(buildClientResponseFromStored(existingScan), {
          headers: responseHeaders(),
        });
      }
    }

    // 2. Check 24h tree-result cache (saves 100% of API costs on example tree & repeated trees)
    const cachedResult = getCachedTreeScanResult(treeHash);
    const isCacheHit = Boolean(cachedResult);

    // 3. Enforce daily per-IP + device cookie limit (2/24h free, 20/24h Scan Pass),
    //    burst cap, and global daily cap (300/day).
    //    Bypassed strictly in local development (`NODE_ENV !== "production"` unless FORCE_QUOTA_IN_DEV=1).
    const paidPass = resolveActiveScanPass(req, device.deviceId);
    const skipLocalQuota = isLocalTestingEnv();
    const quota = skipLocalQuota
      ? { allowed: true, isPaidPass: Boolean(paidPass) }
      : checkFreeScanQuota({
          ip,
          deviceId: device.deviceId,
          isExample,
          isCacheHit,
          paidPass,
        });

    if (!quota.allowed && quota.code) {
      if (quota.code === "GLOBAL_DAILY_CAP_REACHED") {
        reportApiFailure({
          provider: "quota",
          operation: "global_daily_free_cap",
          statusCode: 429,
          detail: `Global daily free scan cap reached (${quota.limit ?? 300}/day)`,
          severity: "warning",
          throttleMs: 900_000, // At most once every 15 min
        });
      }
      const effectiveLimit = quota.limit ?? DAILY_FREE_SCAN_LIMIT;
      return NextResponse.json(
        {
          error: buildQuotaErrorMessage(
            locale,
            quota.code,
            effectiveLimit,
            Boolean(quota.isPaidPass)
          ),
          code: quota.code,
          limit: effectiveLimit,
          retryAfterSec: quota.retryAfterSec,
          lastScanId: quota.lastScanId,
          isPaidPass: Boolean(quota.isPaidPass),
          passExpiresAt: quota.passExpiresAt,
          scanPassOffer: !quota.isPaidPass
            ? {
                priceEur: SCAN_PASS_PRICE_EUR,
                dailyLimit: PAID_DAILY_SCAN_LIMIT,
                durationDays: SCAN_PASS_DURATION_DAYS,
              }
            : undefined,
        },
        {
          status: 429,
          headers: responseHeaders({
            "Retry-After": String(quota.retryAfterSec ?? 600),
          }),
        }
      );
    }

    // 4. Reuse cached research (€0) or run live OSINT research
    const { teaser, fullReport } = cachedResult
      ? cachedResult
      : await runDiyMiniResearch(tree, locale, {
          intent,
          entryMode,
          knowsBenefits,
          genealogyFocus,
        });

    if (!cachedResult) {
      setCachedTreeScanResult(treeHash, teaser, fullReport);
    }

    // Primary scan report is completely FREE ("basic" tier) to maximize trust & warm up to Deep Research.
    const initialTier: ReportTier = "basic";
    const deepJob = createIdleDeepJob();

    const scanId = randomUUID();
    const stored: StoredTreeScan = {
      scanId,
      tree,
      locale,
      tier: initialTier,
      unlocked: true,
      teaser,
      fullReport,
      deepJob,
      createdAt: Date.now(),
    };
    await saveTreeScan(stored);

    recordFreeScanUsage({
      ip,
      deviceId: device.deviceId,
      treeHash,
      scanId,
      isExample,
      wasCacheHit: isCacheHit,
      paidPass,
    });

    return NextResponse.json(buildClientResponseFromStored(stored), {
      headers: responseHeaders(),
    });
  } catch (err) {
    await reportServerException(err, {
      source: "api_tree_scan",
      pathname: "/api/tree-scan",
      method: "POST",
      statusCode: 500,
    });
    return NextResponse.json(
      { error: "Failed to run live roots research." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
