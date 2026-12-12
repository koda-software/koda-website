import type { Metadata } from "next";
import { commonContent, navItems } from "@/content/en/common";
import { contactContent } from "@/content/en/contact";
import { demoContent } from "@/content/en/demo";
import { DemoPage } from "@/components/layout/DemoPage";
import { PageShell } from "@/components/layout/PageShell";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createPageMetadata({
  locale: "en",
  page: "demo",
  ...demoContent.seo,
});

export default function EnDemoPage() {
  return (
    <PageShell locale="en" page="demo" shell={commonContent} navItems={navItems}>
      <DemoPage locale="en" content={demoContent} contactForm={contactContent.form} />
    </PageShell>
  );
}
