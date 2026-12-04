import type { Metadata } from "next";
import { commonContent, navItems } from "@/content/pl/common";
import { useCaseHubLinks, useCasesHubIndexable, useCasesIndexContent } from "@/content/pl/use-cases";
import { PageShell } from "@/components/layout/PageShell";
import { UseCasesIndexPage } from "@/components/layout/UseCasePage";
import { localizePath } from "@/lib/i18n/routes";
import { useCasesBasePath } from "@/lib/i18n/use-cases";
import { BreadcrumbJsonLd } from "@/lib/seo/json-ld";
import { createUseCaseMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createUseCaseMetadata({ path: useCasesBasePath, ...useCasesIndexContent.seo, noIndex: !useCasesHubIndexable });

export default function PlUseCasesPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: commonContent.nav.home, path: localizePath("pl", "home") },
          { name: useCasesIndexContent.navLabel, path: useCasesBasePath },
        ]}
      />
      {/* No English use-case pages yet: the language switch leads to the English homepage. */}
      <PageShell alternatePaths={{ en: localizePath("en", "home"), pl: useCasesBasePath }} locale="pl" navItems={navItems} page="home" shell={commonContent}>
        <UseCasesIndexPage
          content={useCasesIndexContent}
          ctas={{ primary: localizePath("pl", "contact"), secondary: localizePath("pl", "opero") }}
          links={useCaseHubLinks}
        />
      </PageShell>
    </>
  );
}
