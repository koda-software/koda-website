import { renderSiteCard } from "@/lib/og/site-card";

/** The Polish link preview card; see app/og-image.png/route.tsx. */
export const dynamic = "force-static";

export function GET() {
  return renderSiteCard("pl");
}
