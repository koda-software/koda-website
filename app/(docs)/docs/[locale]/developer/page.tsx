import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { DocsBody, DocsPage, DocsTitle, DocsDescription } from 'fumadocs-ui/layouts/docs/page';

import { AccessNotice } from '@/components/developer/access-notice';
import { PortalShell } from '@/components/developer/portal-shell';
import { SectionStatus } from '@/components/developer/section-status';
import { developerText } from '@/lib/developer/messages';
import { portalHomePath } from '@/lib/developer/paths';
import { getSections, publicTree } from '@/lib/developer/source';
import { isLocale, locales, type Locale } from '@/lib/docs/i18n';
import { getPublicUrl } from '@/lib/docs/site';

type Params = { locale: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { locale } = await params;

  if (!isLocale(locale)) return {};

  const text = developerText(locale);

  return {
    title: { absolute: text.homeTitle },
    description: text.homeDescription,
    // The portal is for licensed partners who arrive from Opero, so no page of it is offered to search.
    robots: { index: false, follow: false },
    alternates: {
      canonical: getPublicUrl(portalHomePath(locale)),
      languages: {
        ...Object.fromEntries(locales.map((other) => [other, getPublicUrl(portalHomePath(other))])),
        'x-default': getPublicUrl(portalHomePath('en')),
      },
    },
    openGraph: { title: text.homeTitle, description: text.homeDescription, url: getPublicUrl(portalHomePath(locale)) },
  };
}

/** The portal home (static, reachable without a session, kept out of search): what the portal is, the coming program, and the sections. */
export default async function DeveloperHome({ params }: { params: Promise<Params> }) {
  const { locale: raw } = await params;

  if (!isLocale(raw)) notFound();

  const locale = raw as Locale;
  const text = developerText(locale);

  return (
    <PortalShell locale={locale} tree={publicTree(locale, text.homeLabel)}>
      <DocsPage toc={[]} full>
        <DocsTitle>{text.homeTitle}</DocsTitle>
        <DocsDescription>{text.homeDescription}</DocsDescription>
        <DocsBody>
          <Suspense fallback={null}>
            <AccessNotice messages={{ invalid: text.noticeInvalid, locked: text.noticeLocked }} />
          </Suspense>
          {text.homeIntro.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}

          <h2>{text.sectionsTitle}</h2>
          <div className="not-prose grid gap-4 sm:grid-cols-2">
            {getSections(locale).map((section) => (
              <Link
                key={section.key}
                href={section.url}
                className="flex flex-col gap-2 rounded-xl border bg-fd-card p-5 transition-colors hover:border-fd-primary"
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="text-lg font-semibold">{section.title}</span>
                  <SectionStatus
                    scope={section.scope}
                    labels={{ locked: text.locked, unlocked: text.unlocked, public: text.public }}
                  />
                </span>
                {section.description ? (
                  <span className="text-sm text-fd-muted-foreground">{section.description}</span>
                ) : null}
                <span className="text-sm font-medium text-fd-primary">{text.openSection} →</span>
              </Link>
            ))}
          </div>

          <h2>{text.programTitle}</h2>
          <p>{text.programText}</p>
        </DocsBody>
      </DocsPage>
    </PortalShell>
  );
}
