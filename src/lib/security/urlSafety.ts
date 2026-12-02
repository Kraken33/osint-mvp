const BLOCKED_OSINT_DOMAINS = [
  "facebook.com",
  "instagram.com",
  "tiktok.com",
  "linkedin.com",
  "twitter.com",
  "x.com",
  "pinterest.com",
  "youtube.com",
  "vk.com",
  "ok.ru",
  "amazon.",
  "ebay.",
  "reddit.com",
  "quora.com",
  "tilda.ws",
  "blogspot.",
  "livejournal.com",
  "dzen.ru",
  "zen.yandex",
  "wixsite.com",
  "wordpress.com",
  "medium.com",
];

export const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const CONTRACT_ID_REGEX = /^[A-Za-z0-9_-]{8,128}$/;

export function isValidUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_REGEX.test(value.trim());
}

export function isValidContractId(value: unknown): value is string {
  return typeof value === "string" && CONTRACT_ID_REGEX.test(value.trim());
}

function isPrivateOrLocalHostname(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (!host) return true;

  if (
    host === "localhost" ||
    host === "0.0.0.0" ||
    host === "::" ||
    host === "::1" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".arpa")
  ) {
    return true;
  }

  // Reject single-label hostnames (e.g. intranet, metadata, db) and pure integer/hex IP encodings
  if (!host.includes(".") && !host.includes(":")) {
    return true;
  }

  // IPv4 literal check
  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [a, b] = [Number(ipv4Match[1]), Number(ipv4Match[2])];
    if (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127) ||
      a >= 224
    ) {
      return true;
    }
  }

  // IPv6 private / link-local / loopback / IPv4-mapped ranges
  if (host.includes(":")) {
    if (
      host === "::1" ||
      host.startsWith("fe80:") ||
      host.startsWith("fc") ||
      host.startsWith("fd") ||
      host.startsWith("::ffff:127.") ||
      host.startsWith("::ffff:10.") ||
      host.startsWith("::ffff:192.168.") ||
      host.startsWith("::ffff:169.254.")
    ) {
      return true;
    }
  }

  return false;
}

export function isBlockedOsintDomain(hostname: string): boolean {
  const clean = hostname.replace(/^www\./, "").toLowerCase();
  return BLOCKED_OSINT_DOMAINS.some((b) => clean.includes(b));
}

export function sanitizeExternalUrl(
  raw: unknown,
  options?: { requireHttps?: boolean; blockSocial?: boolean }
): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 2048) return null;

  try {
    const parsed = new URL(trimmed);
    const allowedProtocol = options?.requireHttps
      ? parsed.protocol === "https:"
      : parsed.protocol === "https:" || parsed.protocol === "http:";

    if (!allowedProtocol) return null;
    if (parsed.username || parsed.password) return null;
    if (isPrivateOrLocalHostname(parsed.hostname)) return null;
    if (options?.blockSocial && isBlockedOsintDomain(parsed.hostname)) {
      return null;
    }

    return parsed.toString();
  } catch {
    return null;
  }
}
