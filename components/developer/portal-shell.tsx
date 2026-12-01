import type { ReactNode } from 'react';
import type * as PageTree from 'fumadocs-core/page-tree';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import type { LayoutTab } from 'fumadocs-ui/layouts/shared';

import { DeveloperBrand } from '@/components/developer/developer-brand';
import { developerText } from '@/lib/developer/messages';
import { portalHomePath } from '@/lib/developer/paths';
import { getSections } from '@/lib/developer/source';
import type { Locale } from '@/lib/docs/i18n';
import { withoutPageDescriptions } from '@/lib/docs/page-tree';

/**
 * The portal's chrome around one page: the "Opero Developer" header, the sections as top-level tabs
 * and the sidebar the page passes in (`tree`). Pages pass their own tree because a public page may
 * only list public pages, while a gated page, rendered for a session with the scope, lists its
 * whole section.
 */
export function PortalShell({
  locale,
  tree,
  children,
}: {
  locale: Locale;
  tree: PageTree.Root;
  children: ReactNode;
}) {
  const text = developerText(locale);
  const urls = collectUrls(tree);
  const tabs: LayoutTab[] = [
    { title: text.homeLabel, url: portalHomePath(locale), urls: new Set([portalHomePath(locale)]) },
    ...getSections(locale).map((section) => ({
      title: section.title,
      url: section.url,
      urls: new Set([section.url, ...[...urls].filter((url) => url.startsWith(`${section.url}/`))]),
    })),
  ];

  return (
    <DocsLayout
      tree={withoutPageDescriptions(tree)}
      tabs={tabs}
      tabMode="top"
      nav={{ title: <DeveloperBrand />, url: portalHomePath(locale) }}
      links={[{ text: text.productDocs, url: `/docs/${locale}`, active: 'none' }]}
      containerProps={{ className: 'opero-developer' }}
      // The site's search covers the product docs only; the portal has none yet (D17).
      searchToggle={{ enabled: false }}
    >
      {children}
    </DocsLayout>
  );
}

function collectUrls(tree: PageTree.Root): Set<string> {
  const urls = new Set<string>();
  const visit = (node: PageTree.Node) => {
    if (node.type === 'page') urls.add(node.url);
    if (node.type === 'folder') {
      if (node.index) urls.add(node.index.url);
      node.children.forEach(visit);
    }
  };

  tree.children.forEach(visit);

  return urls;
}
