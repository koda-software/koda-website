import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { commonContent, navItems } from "@/content/pl/common";
import { getUseCase, useCases, useCasesIndexContent } from "@/content/pl/use-cases";
import { PageShell } from "@/components/layout/PageShell";
import { UseCasePage } from "@/components/layout/UseCasePage";
import { localizePath } from "@/lib/i18n/routes";
import { pathOfUseCase, useCasesBasePath } from "@/lib/i18n/use-cases";
import { BreadcrumbJsonLd, FaqJsonLd, VideoJsonLd } from "@/lib/seo/json-ld";
import { createUseCaseMetadata } from "@/lib/seo/metadata";

/** Only the pages that exist are valid children of the hub. */
export const dynamicParams = false;

// Drafts are built too, so a page can be reviewed at its final URL before it is published.
export function generateStaticParams() {
  return useCases.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: PageProps<"/pl/zastosowania/[slug]">): Promise<Metadata> {
  const page = getUseCase((await params).slug);

  return page ? createUseCaseMetadata({ path: pathOfUseCase(page.slug), ...page.seo, noIndex: page.status === "draft", image: page.shareImage }) : {};
}

export default async function PlUseCasePage({ params }: PageProps<"/pl/zastosowania/[slug]">) {
  const page = getUseCase((await params).slug);

  if (!page) {
    notFound();
  }

  const path = pathOfUseCase(page.slug);

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: commonContent.nav.home, path: localizePath("pl", "home") },
          { name: useCasesIndexContent.navLabel, path: useCasesBasePath },
          { name: page.navLabel, path },
        ]}
      />
      <FaqJsonLd items={page.faq.items} />
      {page.hero.video ? <VideoJsonLd locale="pl" {...page.hero.video} /> : null}
      <PageShell alternatePaths={{ en: localizePath("en", "home"), pl: path }} locale="pl" navItems={navItems} page="home" shell={commonContent}>
        <UseCasePage content={page} ctas={{ primary: localizePath("pl", "contact"), secondary: localizePath("pl", "opero") }} index={useCasesIndexContent} />
      </PageShell>
    </>
  );
}
