import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page';

import { getDeveloperMDXComponents } from '@/components/developer/mdx';
import { PortalShell } from '@/components/developer/portal-shell';
import { currentDeveloperSession } from '@/lib/developer/access';
import { sectionPath } from '@/lib/developer/paths';
import { sectionScope } from '@/lib/developer/sections';
import { hasScope } from '@/lib/developer/session';
import { developerSource, isPhysicalDeveloperPage, sectionTree } from '@/lib/developer/source';
import { isLocale, type Locale } from '@/lib/docs/i18n';
import { getFooterItems } from '@/lib/docs/page-tree';

/**
 * A page inside a section. Rendered per request (never prerendered, so never in the static output),
 * and for a gated section only for a session holding its scope: proxy.ts turns the others away
 * first, and this checks again so the proxy is not the only line.
 */
export const dynamic = 'force-dynamic';

type Params = { locale: string; section: string; slug: string[] };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { locale, section, slug } = await params;
  const page = await allowedPage(locale, section, slug);

  return { robots: { index: false, follow: false }, ...(page && page !== 'locked' ? { title: page.data.title } : {}) };
}

async function allowedPage(locale: string, section: string, slug: string[]) {
  if (!isLocale(locale)) return null;

  const scope = sectionScope(section);

  if (scope === undefined) return null;
  if (scope && !hasScope(await currentDeveloperSession(), scope)) return 'locked' as const;

  const page = developerSource.getPage([section, ...slug], locale);

  return page && isPhysicalDeveloperPage(page, locale) ? page : null;
}

export default async function SectionPage({ params }: { params: Promise<Params> }) {
  const { locale: raw, section, slug } = await params;
  const page = await allowedPage(raw, section, slug);

  if (page === 'locked') redirect(`${sectionPath(raw as Locale, section)}?access=locked`);
  if (!page) notFound();

  const locale = raw as Locale;
  const tree = sectionTree(locale, section);

  if (!tree) notFound();

  const MDX = page.data.body;

  return (
    <PortalShell locale={locale} tree={tree}>
      <DocsPage toc={page.data.toc} full={page.data.full} footer={{ items: getFooterItems(tree, page.url) }}>
        <DocsTitle>{page.data.title}</DocsTitle>
        <DocsDescription>{page.data.description}</DocsDescription>
        <DocsBody>
          <MDX components={getDeveloperMDXComponents()} />
        </DocsBody>
      </DocsPage>
    </PortalShell>
  );
}
