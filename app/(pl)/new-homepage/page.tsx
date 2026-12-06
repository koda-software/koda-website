import type { Metadata } from "next";
import { commonContent, navItems } from "@/content/pl/common";
import { newHomeContent, newHomeCtas } from "@/content/pl/new-home";
import { RecentArticles } from "@/components/blog/RecentArticles";
import { NewHomeScaffold } from "@/components/layout/NewHomeScaffold";
import { PageShell } from "@/components/layout/PageShell";

/*
 * Draft of the repositioned Polish homepage (vault: website/homepage-repositioning-plan.md).
 * Not in the sitemap (it is built from route keys) and kept out of search until it replaces `/`.
 */
export const metadata: Metadata = {
  title: newHomeContent.seo.title,
  description: newHomeContent.seo.description,
  robots: { index: false, follow: false },
};

export default function NewHomePage() {
  return (
    <PageShell locale="pl" page="home" shell={commonContent} navItems={navItems} alternatePaths={{ pl: "/new-homepage" }}>
      <NewHomeScaffold
        content={newHomeContent}
        primaryHref={newHomeCtas.primary}
        pricingHref={newHomeCtas.pricing}
        recentArticles={<RecentArticles locale="pl" />}
        useCaseHref={newHomeCtas.useCase}
      />
    </PageShell>
  );
}
