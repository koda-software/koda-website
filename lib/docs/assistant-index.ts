import { absoluteUrl } from '@/lib/seo/site';
import { assistantMarkdown } from '@/lib/docs/assistant-markdown.mjs';
import { isApiOperationPage, isPhysicalLocalePage, source } from '@/lib/docs/source';
import type { Locale } from '@/lib/docs/i18n';

/**
 * The docs as Opero's in-app assistant (Kajtek) reads them: a table of contents it
 * keeps in its prompt, and each page as plain Markdown it fetches when it needs the
 * detail. Same pages as static.json: this locale's own files, without the generated
 * API operation pages (their hand-written API pages stay).
 */
export type AssistantIndexPage = {
  /** The page's slug path, unique within the locale (`opero/07-automatyzacja/reguly`); the docs home is `index`. */
  path: string;
  title: string;
  description: string;
  /** The Opero guide's chapter folder, or the top-level folder (`api`, `extensions`); `index` for the home page. */
  section: string;
  url: string;
  markdownUrl: string;
};

export type AssistantIndex = {
  version: 1;
  locale: Locale;
  pages: AssistantIndexPage[];
};

function assistantPages(locale: Locale) {
  return source
    .getPages(locale)
    .filter((page) => isPhysicalLocalePage(page, locale) && !isApiOperationPage(page));
}

const HOME = 'index';

function pagePath(slugs: readonly string[]): string {
  return slugs.length > 0 ? slugs.join('/') : HOME;
}

function pageSection(slugs: readonly string[]): string {
  if (slugs[0] === 'opero' && slugs.length > 1) return slugs[1];
  return slugs[0] ?? HOME;
}

export function markdownPath(locale: Locale, slugs: readonly string[]): string {
  return `/docs/${locale}/md/${pagePath(slugs)}`;
}

export function assistantIndex(locale: Locale): AssistantIndex {
  return {
    version: 1,
    locale,
    pages: assistantPages(locale).map((page) => ({
      path: pagePath(page.slugs),
      title: page.data.title,
      description: page.data.description ?? '',
      section: pageSection(page.slugs),
      url: absoluteUrl(page.url),
      markdownUrl: absoluteUrl(markdownPath(locale, page.slugs)),
    })),
  };
}

/** Every page's slugs, for the Markdown route's static params. */
export function assistantPageSlugs(locale: Locale): string[][] {
  return assistantPages(locale).map((page) => pagePath(page.slugs).split('/'));
}

/**
 * The page as Markdown with its title and description on top, with absolute links and
 * without MDX residue (see assistant-markdown.mjs); null when it is not listed.
 */
export async function assistantPageMarkdown(
  locale: Locale,
  slugs: readonly string[],
): Promise<string | null> {
  const path = slugs.join('/');
  const page = assistantPages(locale).find((candidate) => pagePath(candidate.slugs) === path);
  if (!page) return null;
  const url = absoluteUrl(page.url);
  const body = assistantMarkdown(await page.data.getText('processed'), {
    pageUrl: url,
    absolute: absoluteUrl,
    locale,
  });
  const head = [`# ${page.data.title}`, page.data.description].filter(Boolean).join('\n\n');
  return `${head}\n\nSource: ${url}\n\n${body}\n`;
}
