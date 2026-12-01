import type { ReactNode } from 'react';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';

import { baseOptions } from '@/lib/docs/layout.shared';
import { isLocale, type Locale } from '@/lib/docs/i18n';
import { withoutPageDescriptions } from '@/lib/docs/page-tree';
import { source } from '@/lib/docs/source';

/** The product docs: fumadocs' layout with the product sidebar, around every page of `source`. */
export default async function ProductDocsLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const safeLocale = (isLocale(locale) ? locale : 'en') as Locale;

  return (
    <DocsLayout tree={withoutPageDescriptions(source.pageTree[safeLocale])} {...baseOptions(safeLocale)}>
      {children}
    </DocsLayout>
  );
}
