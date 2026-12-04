import { docs } from 'collections/server';
import { loader } from 'fumadocs-core/source';

import { defaultLocale, i18n, type Locale } from '@/lib/docs/i18n';

export const source = loader({
  baseUrl: '/docs',
  i18n,
  source: docs.toFumadocsSource(),
  // fumadocs' default URL puts the locale in front of baseUrl (/en/docs/…). The public URLs
  // are /docs/en/…, so build them here.
  url: (slugs, locale) => `/docs/${[locale ?? defaultLocale, ...slugs].join('/')}`,
});

/**
 * True when the page's file is in that locale's own folder. fumadocs also lists the default
 * locale's page under the other locale when no translation exists; those aren't built.
 */
/**
 * True for an API reference page generated from one OpenAPI operation. There are over a
 * hundred per language, each a parameter table with a sentence of text, and Google crawled
 * them without indexing them. They stay out of the index and the sitemap so the crawl goes
 * to the guide and the hand-written API pages; the pages themselves and their links still work.
 */
export function isApiOperationPage(page: { data: object }): boolean {
  return '_openapi' in page.data && Boolean(page.data._openapi);
}

export function isPhysicalLocalePage(
  page: { absolutePath?: string },
  locale: Locale,
): boolean {
  return (
    page.absolutePath
      ?.replaceAll('\\', '/')
      .includes(`content/docs/${locale}/`) ?? false
  );
}
