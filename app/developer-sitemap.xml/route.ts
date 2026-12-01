import { renderDeveloperSitemap } from "@/lib/developer/sitemap";

export const dynamic = "force-static";

/** The public developer portal pages, next to /docs-sitemap.xml. Listed in robots.txt. Gated pages never appear. */
export function GET() {
  return new Response(renderDeveloperSitemap(), {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
