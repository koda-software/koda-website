import { developer } from 'collections/server';
import { loader } from 'fumadocs-core/source';
import type * as PageTree from 'fumadocs-core/page-tree';

import { i18n, type Locale } from '@/lib/docs/i18n';
import { portalHomePath } from '@/lib/developer/paths';
import { isGatedPath, sectionScope } from '@/lib/developer/sections';

/**
 * The developer portal's pages (content/developer). Never merged into the product `source`
 * (lib/docs/source.ts), so nothing here reaches the product sidebar, static.json, the docs
 * sitemap, llms.txt, Algolia or the docs snapshot.
 */
export const developerSource = loader({
  baseUrl: '/docs',
  i18n,
  source: developer.toFumadocsSource(),
  url: (slugs, locale) => [portalHomePath((locale ?? 'en') as Locale), ...slugs].join('/'),
});

export type DeveloperPage = NonNullable<ReturnType<typeof developerSource.getPage>>;

/** True when the page's file is in that locale's own folder (no fallback to the other language). */
export function isPhysicalDeveloperPage(page: { absolutePath?: string }, locale: Locale): boolean {
  return page.absolutePath?.replaceAll('\\', '/').includes(`content/developer/${locale}/`) ?? false;
}

/** A gated page: inside a section that declares a scope, and not that section's landing page. */
export function isGatedPage(page: { slugs: string[] }): boolean {
  return isGatedPath(page.slugs[0], page.slugs.slice(1));
}

export type SectionSummary = {
  key: string;
  title: string;
  description?: string;
  url: string;
  scope: string | null;
  /** The first page after the landing page, where "Open the documentation" goes. */
  entryUrl?: string;
};

/** The sections in the order of their folders, each with its landing page's text. */
export function getSections(locale: Locale): SectionSummary[] {
  return sectionFolders(locale).map((folder) => {
    const key = folderKey(folder, locale);
    const landing = developerSource.getPage([key], locale);
    // meta.json lists the landing page (`index`) among the section's pages: skip it.
    const firstPage = firstPageOf(folder, landing?.url);

    return {
      key,
      title: typeof folder.name === 'string' ? folder.name : key,
      description: landing?.data.description,
      url: landing?.url ?? `${portalHomePath(locale)}/${key}`,
      scope: sectionScope(key) ?? null,
      entryUrl: firstPage?.url,
    };
  });
}

/** The sidebar of a section: its landing page first, then every page and group it lists. */
export function sectionTree(locale: Locale, section: string): PageTree.Root | null {
  const folder = sectionFolders(locale).find((node) => folderKey(node, locale) === section);

  if (!folder) return null;

  return { name: folder.name, children: [...(folder.index ? [folder.index] : []), ...folder.children] };
}

/**
 * The public sidebar: the portal home and every section's landing page, and nothing inside a gated
 * section, so no static page names a gated one.
 */
export function publicTree(locale: Locale, homeLabel: string): PageTree.Root {
  const children: PageTree.Node[] = [{ type: 'page', name: homeLabel, url: portalHomePath(locale) }];

  for (const folder of sectionFolders(locale)) {
    const key = folderKey(folder, locale);

    if (sectionScope(key)) {
      if (folder.index) children.push({ ...folder.index, name: folder.name });
    } else {
      children.push(folder);
    }
  }

  return { name: homeLabel, children };
}

function sectionFolders(locale: Locale): PageTree.Folder[] {
  return developerSource.pageTree[locale].children.filter(
    (node): node is PageTree.Folder => node.type === 'folder',
  );
}

function folderKey(folder: PageTree.Folder, locale: Locale): string {
  const url = folder.index?.url ?? firstPageOf(folder)?.url ?? '';

  return url.slice(portalHomePath(locale).length + 1).split('/')[0];
}

function firstPageOf(folder: PageTree.Folder, skipUrl?: string): PageTree.Item | undefined {
  for (const node of folder.children) {
    if (node.type === 'page' && !node.external && node.url !== skipUrl) return node;
    if (node.type === 'folder') {
      const page = node.index ?? firstPageOf(node, skipUrl);
      if (page && page.url !== skipUrl) return page;
    }
  }

  return undefined;
}
