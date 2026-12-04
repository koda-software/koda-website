import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page';

import { AccessNotice } from '@/components/developer/access-notice';
import { getDeveloperMDXComponents } from '@/components/developer/mdx';
import { PortalShell } from '@/components/developer/portal-shell';
import { SectionStatus } from '@/components/developer/section-status';
import { developerText } from '@/lib/developer/messages';
import { currentDeveloperSession } from '@/lib/developer/access';
import { sectionScope } from '@/lib/developer/sections';
import { hasScope } from '@/lib/developer/session';
import {
  developerSource,
  getSections,
  isPhysicalDeveloperPage,
  publicTree,
  sectionTree,
} from '@/lib/developer/source';
import { isLocale, locales, type Locale } from '@/lib/docs/i18n';
import { getPublicUrl, metaDescription } from '@/lib/docs/site';

type Params = { locale: string; section: string };

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) => getSections(locale).map((section) => ({ locale, section: section.key })));
}

function landingPage(locale: string, section: string) {
  if (!isLocale(locale)) return null;

  const page = developerSource.getPage([section], locale);

  return page && isPhysicalDeveloperPage(page, locale) ? page : null;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { locale, section } = await params;
  const page = landingPage(locale, section);

  if (!page) return {};

  const languages: Record<string, string> = {};

  for (const other of locales) {
    const twin = landingPage(other, section);
    if (twin) languages[other] = getPublicUrl(twin.url);
  }

  if (languages.en) languages['x-default'] = languages.en;

  return {
    title: page.data.title,
    description: metaDescription(page.data.description),
    robots: { index: false, follow: false },
    alternates: { canonical: getPublicUrl(page.url), languages },
    openGraph: { title: page.data.title, description: metaDescription(page.data.description), url: getPublicUrl(page.url) },
  };
}

/**
 * A section's landing page (reachable without a session, kept out of search): what the section is and how to get in. For a gated
 * section the sidebar shows only the public pages unless the visitor's session holds its scope.
 */
export default async function SectionLanding({ params }: { params: Promise<Params> }) {
  const { locale: raw, section } = await params;
  const page = landingPage(raw, section);

  if (!page) notFound();

  const locale = raw as Locale;
  const text = developerText(locale);
  const scope = sectionScope(section) ?? null;
  const summary = getSections(locale).find((item) => item.key === section);
  // A visitor with the section's scope gets its whole sidebar here too, as on every page inside it;
  // everyone else only the public pages. Reading the session renders this page per request.
  const open = !scope || hasScope(await currentDeveloperSession(), scope);
  const tree = (open ? sectionTree(locale, section) : null) ?? publicTree(locale, text.homeLabel);
  const MDX = page.data.body;

  return (
    <PortalShell locale={locale} tree={tree}>
      <DocsPage toc={page.data.toc} full={page.data.full}>
        <DocsTitle>{page.data.title}</DocsTitle>
        <DocsDescription>{page.data.description}</DocsDescription>
        <DocsBody>
          <Suspense fallback={null}>
            <AccessNotice messages={{ invalid: text.noticeInvalid, locked: text.noticeLocked }} />
          </Suspense>
          {scope ? (
            <div className="not-prose mb-8 flex flex-col gap-3 rounded-xl border bg-fd-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-semibold">{text.howToGetAccess}</span>
                <SectionStatus scope={scope} labels={{ locked: text.locked, unlocked: text.unlocked, public: text.public }} />
              </div>
              <p className="text-sm text-fd-muted-foreground">{text.accessSteps}</p>
              <p className="text-sm text-fd-muted-foreground">
                {text.cliHint} <code className="rounded bg-fd-muted px-1 py-0.5 text-xs">opero-ext docs</code>.{' '}
                {text.accessRemembered}
              </p>
              {summary?.entryUrl ? (
                <Link
                  href={summary.entryUrl}
                  prefetch={false}
                  className="self-start rounded-md bg-fd-primary px-3 py-1.5 text-sm font-medium text-fd-primary-foreground"
                >
                  {text.openDocumentation}
                </Link>
              ) : null}
            </div>
          ) : null}
          <MDX components={getDeveloperMDXComponents()} />
        </DocsBody>
      </DocsPage>
    </PortalShell>
  );
}
