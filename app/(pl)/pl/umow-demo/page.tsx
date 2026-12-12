import type { Metadata } from "next";
import { commonContent, navItems } from "@/content/pl/common";
import { contactContent } from "@/content/pl/contact";
import { demoContent } from "@/content/pl/demo";
import { DemoPage } from "@/components/layout/DemoPage";
import { PageShell } from "@/components/layout/PageShell";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createPageMetadata({
  locale: "pl",
  page: "demo",
  ...demoContent.seo,
});

export default function PlDemoPage() {
  return (
    <PageShell locale="pl" page="demo" shell={commonContent} navItems={navItems}>
      <DemoPage locale="pl" content={demoContent} contactForm={contactContent.form} />
    </PageShell>
  );
}
