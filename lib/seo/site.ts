import { getAllLocalizedRoutes, localizePath, pageKeys, type PageKey } from "@/lib/i18n/routes";
import type { Locale } from "@/lib/i18n/config";

export const siteConfig = {
  name: "KodaSoft",
  productName: "Opero",
  /**
   * Ends every page title. "Opero" alone competes with an unrelated US product,
   * so the product and company names travel together.
   */
  titleSuffix: "Opero by KodaSoft",
  url: normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL || "https://www.kodasoft.pl"),
  logo: "/branding/kodasoft-logo.svg",
  /**
   * One plain sentence about what the company makes. Assistants answering
   * "who builds Opero" quote the Organization record, so it says the thing
   * outright rather than leaving it to be inferred from the pages.
   */
  description:
    "KodaSoft builds Opero, a low-code BPM platform for modelling business processes, document workflow, automation, reporting and permissions on one data model.",
  /**
   * Profiles that confirm the company is the same entity across the web. Add
   * the real URLs (LinkedIn, GitHub, company registers) as they exist: this is
   * what lets a search or answer engine connect the site to everything else
   * written about KodaSoft. Empty entries are dropped.
   */
  sameAs: ["https://www.linkedin.com/company/kodasoftpl/"],
};

/**
 * Bump when the site-wide card's look or copy changes (lib/og/site-card.tsx).
 * LinkedIn, Facebook and Slack keep a shared image for weeks by its address, so
 * a new `?v=` is what makes them fetch the new card. The routes ignore the query.
 */
const siteCardVersion = "2";

/**
 * The site-wide 1200x630 link preview in the page's language (app/og-image.png
 * and app/og-image-pl.png), for every page without a card of its own.
 */
export function defaultOgImage(locale: Locale) {
  return `${locale === "pl" ? "/og-image-pl.png" : "/og-image.png"}?v=${siteCardVersion}`;
}

export const routeMap = pageKeys.map((page) => ({
  page,
  paths: {
    en: localizePath("en", page),
    pl: localizePath("pl", page),
  } satisfies Record<Locale, string>,
}));

export const sitemapRoutes = getAllLocalizedRoutes();

export function getRoutePath(page: PageKey, locale: Locale) {
  return localizePath(locale, page);
}

/**
 * Drops a brand ending an editor already typed (e.g. a CMS meta title ending in "| Opero"),
 * since the layout template appends `titleSuffix` and the brand would otherwise appear twice.
 */
export function withoutBrandSuffix(title: string) {
  return title.replace(/\s+[|–—-]\s+(?:Opero by KodaSoft|Opero|KodaSoft)\s*$/i, "").trim() || title;
}

export function absoluteUrl(path: string) {
  return new URL(path, siteConfig.url).toString();
}

function normalizeSiteUrl(url: string) {
  const parsedUrl = new URL(url);

  if (parsedUrl.hostname === "kodasoft.pl") {
    parsedUrl.hostname = "www.kodasoft.pl";
  }

  return parsedUrl.toString().replace(/\/$/, "");
}
