import { locales } from "@/lib/i18n/config";
import { localizePath } from "@/lib/i18n/routes";

/**
 * GA4 events for the path to a demo. They go through `gtag`, which the consent
 * bootstrap defines and the Google tag in GTM forwards to GA4 (the same route
 * the tools' `tool_used` takes), so a new event needs no GTM change. They carry
 * no personal data: only which link or form, and where on the page it sits.
 */

/** Where a call to action leads. */
export type CtaTarget = "demo" | "contact" | "email" | "phone";

type Gtag = (command: "event", name: string, params: Record<string, string>) => void;

export function trackEvent(name: string, params: Record<string, string>) {
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  gtag?.("event", name, params);
}

const pageTargets = new Map<string, CtaTarget>(
  locales.flatMap((locale) => [
    [localizePath(locale, "demo"), "demo"],
    [localizePath(locale, "contact"), "contact"],
  ]),
);

/** The target of a link, or nothing when the link is not a way to reach us. */
export function ctaTarget(href: string, origin: string): CtaTarget | undefined {
  if (href.startsWith("mailto:")) return "email";
  if (href.startsWith("tel:")) return "phone";

  try {
    const url = new URL(href, origin);
    if (url.origin !== origin) return undefined;
    const path = url.pathname.length > 1 ? url.pathname.replace(/\/$/, "") : url.pathname;
    return pageTargets.get(path);
  } catch {
    return undefined;
  }
}

/** The page area a link sits in: an explicit `data-cta-location` wins, then the site header or footer. */
export function ctaLocation(link: Element): string {
  const marked = link.closest("[data-cta-location]")?.getAttribute("data-cta-location");
  if (marked) return marked;
  if (link.closest("header")) return "header";
  if (link.closest("footer")) return "footer";
  return "content";
}
