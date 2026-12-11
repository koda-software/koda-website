import { homeContent as enHome } from "@/content/en/home";
import { homeContent as plHome } from "@/content/pl/home";
import type { Locale } from "@/lib/i18n/config";
import { renderBrandCard } from "./brand-card";

const homeByLocale = { en: enHome, pl: plHome } satisfies Record<Locale, typeof enHome>;

/**
 * The site-wide link preview (`defaultOgImage` in lib/seo/site.ts): the brand
 * card on plain ink, labelled with the homepage's search title and carrying its
 * hero line, so the card says what the homepage says in the page's language.
 * Bump `siteCardVersion` there when this changes.
 */
export function renderSiteCard(locale: Locale) {
  const { seo, hero } = homeByLocale[locale];

  return renderBrandCard({ title: hero.title, label: seo.title });
}
