import { renderSiteCard } from "@/lib/og/site-card";

/**
 * The English link preview card, generated from code (lib/og/site-card.tsx)
 * rather than kept as a picture in `public/`, so it follows the brand and the
 * homepage copy instead of drifting from them. The Polish one is
 * app/og-image-pl.png. Pages link it as `defaultOgImage("en")`, with a `?v=`
 * this route ignores.
 */
export const dynamic = "force-static";

export function GET() {
  return renderSiteCard("en");
}
