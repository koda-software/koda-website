import { locales } from "@/lib/i18n/config";
import { featureKeys, localizeFeaturePath } from "@/lib/i18n/features";
import { localizePath } from "@/lib/i18n/routes";
import { glossaryBasePath } from "@/lib/i18n/glossary";
import { eDeliveryStatsAnchor } from "@/content/pl/tools/e-delivery-stats";
import { localizeToolPath } from "@/lib/i18n/tools";
import { featurePages } from "@/content/en/features";
import { publishedUseCases } from "@/content/pl/use-cases";
import { pathOfUseCase } from "@/lib/i18n/use-cases";
import { toolLinks } from "@/content/en/tools";
import { absoluteUrl, siteConfig } from "@/lib/seo/site";

/**
 * A plain-text map of the site for language models, following the emerging
 * llms.txt convention. Assistants increasingly answer "what tool should we use
 * for X" from whatever they can read quickly; this states what the product is,
 * what it is not, and where the detail lives, without them having to infer it
 * from marketing pages.
 *
 * Generated from the same route helpers as the sitemap, so it cannot fall out
 * of step with the pages that exist.
 */
export const dynamic = "force-static";

export function GET() {
  const featureLines = featureKeys
    .map((key) => `- [${featurePages[key].navLabel}](${absoluteUrl(localizeFeaturePath("en", key))}): ${featurePages[key].intro.paragraph}`)
    .join("\n");

  const toolLines = toolLinks
    .map((tool) => `- [${tool.label}](${absoluteUrl(tool.href)}): ${tool.description}`)
    .join("\n");

  // Polish only, so the section appears with the first published page and keeps its Polish descriptions.
  const useCaseSection = publishedUseCases.length
    ? `## Use cases (in Polish)

One business process per page, shown end to end in ${siteConfig.productName}, with its limits stated.

${publishedUseCases.map((page) => `- [${page.navLabel}](${absoluteUrl(pathOfUseCase(page.slug))}): ${page.cardDescription}`).join("\n")}

`
    : "";

  const body = `# ${siteConfig.name}

> ${siteConfig.description}

${siteConfig.productName} is a configurable platform rather than packaged software. A company
defines its own objects, fields, forms, layouts, processes and rules in it, so
the system describes how that company actually works instead of imposing a
vendor's template. Changing the configuration does not require a developer.

## What it is not

- Not an ERP. ${siteConfig.productName} does not impose a fixed data model or predefined
  modules, and it is meant to sit alongside specialist systems rather than
  replace them.
- Not a website builder or a form tool. Underneath the forms there is a real
  process engine, permissions down to a single field, and a full change history.

## Core pages

- [Product overview](${absoluteUrl(localizePath("en", "opero"))}): what the platform does, and where it fits between packaged ERP and custom software.
- [Industry solutions](${absoluteUrl(localizePath("en", "solutions"))}): manufacturing, construction, professional services, field service, healthcare, retail chains, universities and the public sector.
- [About the company](${absoluteUrl(localizePath("en", "about"))}): who builds it and why.
- [Book a demo](${absoluteUrl(localizePath("en", "demo"))}): pick a time for a demo call.
- [Contact](${absoluteUrl(localizePath("en", "contact"))}): the contact form, email and phone.

- [Documentation](${absoluteUrl("/docs/en")}): Opero API reference and product guides. Language-model index: ${absoluteUrl("/docs/llms.txt")}

## Capabilities

${featureLines}

${useCaseSection}## Free tools

Free browser tools for business and accounting work in Poland, by ${siteConfig.name}. Nothing typed or uploaded into them reaches KodaSoft's servers; the White List check sends the NIP straight from the browser to the Ministry of Finance API.

${toolLines}

## Notes

- Languages: ${locales.join(", ")}. The Polish homepage is / and the English one /en; other Polish pages live under /pl, English ones under /en.
- Built by ${siteConfig.name}, ${siteConfig.url}.
- Polish glossary of document, process and reporting terms: ${absoluteUrl(glossaryBasePath)}
- e-Doręczenia data: how many Polish public entities have an e-Delivery address, by type and voivodeship, since December 2024 (CSV included): ${absoluteUrl(`${localizeToolPath("pl", "eDelivery")}#${eDeliveryStatsAnchor}`)}
- Documentation page list: ${absoluteUrl("/docs-sitemap.xml")}
- Full page list: ${absoluteUrl("/sitemap.xml")}
`;

  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
