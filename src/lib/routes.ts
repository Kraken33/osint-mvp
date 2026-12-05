export type ProductArea = "hub" | "citizenship" | "genealogy";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://rootsradar.cc";

export const ROUTES = {
  home: "/",
  citizenship: {
    landing: "/citizenship",
    check: "/citizenship/check",
    demo: "/citizenship/check?demo=1",
  },
  genealogy: {
    landing: "/genealogy",
    tree: "/genealogy/tree",
    demo: "/genealogy/tree?demo=1",
  },
  report: (scanId: string) => `/report/${encodeURIComponent(scanId)}`,
  pricing: (product?: Exclude<ProductArea, "hub">) =>
    product ? `/pricing?product=${product}` : "/pricing",
  legal: {
    terms: "/terms",
    privacy: "/privacy",
    refund: "/refund",
    impressum: "/impressum",
  },
} as const;

export function getProductHomeRoute(product: ProductArea): string {
  if (product === "citizenship") return ROUTES.citizenship.landing;
  if (product === "genealogy") return ROUTES.genealogy.landing;
  return ROUTES.home;
}

export function getProductAppRoute(product: Exclude<ProductArea, "hub">): string {
  return product === "citizenship"
    ? ROUTES.citizenship.check
    : ROUTES.genealogy.tree;
}
