export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://rootsradar.cc";

export const ROUTES = {
  home: "/",
  check: "/check",
  demo: "/check?demo=1",
  report: (scanId: string) => `/report/${encodeURIComponent(scanId)}`,
  pricing: "/pricing",
  legal: {
    terms: "/terms",
    privacy: "/privacy",
    refund: "/refund",
    impressum: "/impressum",
  },
} as const;
