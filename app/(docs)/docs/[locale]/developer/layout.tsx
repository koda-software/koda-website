import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { docsOgImage } from '@/lib/docs/site';

const portalName = 'Opero Developer';

/** The portal's title template and share card text; the chrome is PortalShell, rendered per page. */
export const metadata: Metadata = {
  title: { default: portalName, template: `%s | ${portalName}` },
  openGraph: { type: 'website', siteName: portalName, title: portalName, images: [docsOgImage] },
};

export default function DeveloperLayout({ children }: { children: ReactNode }) {
  return children;
}
