/**
 * Central legal & operator configuration for payment-provider compliance
 * (Polar.sh, Paddle, Lemon Squeezy, Stripe, Lava.top) and German DDG § 5 Impressum.
 *
 * Override defaults via NEXT_PUBLIC_* environment variables in `.env.local` / Vercel.
 */
export const LEGAL_CONFIG = {
  brandName: "Roots Radar",
  siteUrl:
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://rootsradar.app",
  supportEmail:
    process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() || "support@rootsradar.app",
  operatorName:
    process.env.NEXT_PUBLIC_LEGAL_NAME?.trim() || "Roots Radar (Operator Name)",
  operatorAddress:
    process.env.NEXT_PUBLIC_LEGAL_ADDRESS?.trim() ||
    "Street & Number, Postal Code City, Germany",
  operatorCountry:
    process.env.NEXT_PUBLIC_LEGAL_COUNTRY?.trim() || "Germany",
  vatOrTaxNote:
    process.env.NEXT_PUBLIC_LEGAL_VAT_NOTE?.trim() ||
    "Kleinunternehmer gem. § 19 UStG (or VAT handled by Merchant of Record where applicable)",
  effectiveDate: "2026-12-01",
} as const;
