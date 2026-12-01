import { locales, type Locale } from '@/lib/docs/i18n';
import { portalHomePath } from '@/lib/developer/paths';
import { developerSource, isGatedPage, isPhysicalDeveloperPage } from '@/lib/developer/source';
import { xmlEscape } from '@/lib/docs/sitemap';
import { absoluteUrl } from '@/lib/seo/site';

type Entry = { url: string; alternates: Array<[string, string]> };

/** The public portal pages (home, section landings, public sections), never a gated one. */
export function publicDeveloperEntries(): Entry[] {
  const home = locales.map((locale) => ({
    url: absoluteUrl(portalHomePath(locale)),
    alternates: withDefault(locales.map((other) => [other, absoluteUrl(portalHomePath(other))] as [string, string])),
  }));

  const pages = locales.flatMap((locale) =>
    developerSource
      .getPages(locale)
      .filter((page) => isPhysicalDeveloperPage(page, locale) && !isGatedPage(page))
      .map((page) => {
        const alternates: Array<[string, string]> = [];

        for (const other of locales as readonly Locale[]) {
          const twin = developerSource.getPage(page.slugs, other);
          if (twin && isPhysicalDeveloperPage(twin, other)) alternates.push([other, absoluteUrl(twin.url)]);
        }

        return { url: absoluteUrl(page.url), alternates: withDefault(alternates) };
      }),
  );

  return [...home, ...pages];
}

function withDefault(alternates: Array<[string, string]>): Array<[string, string]> {
  const english = alternates.find(([hreflang]) => hreflang === 'en');

  return english ? [...alternates, ['x-default', english[1]]] : alternates;
}

/** /developer-sitemap.xml, beside /docs-sitemap.xml and listed in robots.txt. */
export function renderDeveloperSitemap(): string {
  const urls = publicDeveloperEntries().map(({ url, alternates }) => {
    const links = alternates
      .map(([hreflang, href]) => `<xhtml:link rel="alternate" hreflang="${hreflang}" href="${xmlEscape(href)}"/>`)
      .join('');

    return `  <url><loc>${xmlEscape(url)}</loc>${links}</url>`;
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}
