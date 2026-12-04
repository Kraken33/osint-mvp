import type { MetadataRoute } from "next";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://rootsradar.cc";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/pricing", "/terms", "/privacy", "/refund", "/impressum"],
        disallow: ["/api/", "/report/"],
      },
      {
        userAgent: [
          "OAI-SearchBot",
          "Claude-SearchBot",
          "Claude-User",
          "PerplexityBot",
        ],
        allow: ["/", "/pricing", "/terms", "/privacy", "/refund", "/impressum"],
        disallow: ["/api/", "/report/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
