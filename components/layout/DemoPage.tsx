import Link from "next/link";
import type { Locale } from "@/lib/i18n/config";
import { localizePath } from "@/lib/i18n/routes";
import type { DemoPageContent } from "@/content/types";
import { demoBookingUrl } from "@/content/booking";
import { MicroHero } from "./MicroHero";

type DemoPageProps = {
  locale: Locale;
  content: DemoPageContent;
};

const shellClass = "mx-auto w-[min(100%,var(--shell-width))] px-[var(--page-gutter)]";
const linkClass = "font-semibold text-[var(--color-ink)] underline decoration-[rgba(2,2,13,0.25)] underline-offset-4 transition-colors duration-150 hover:text-[var(--color-blue)]";

/**
 * The calendar is Microsoft's own booking page in an iframe: availability,
 * the booking form, the confirmation email and the Teams link all come from
 * Bookings, so nothing about the booking passes through this site.
 *
 * The frame runs edge to edge straight under the banner, with no card or
 * border, on the white Bookings uses itself, so it reads as the page rather
 * than as a widget dropped into it. It is at least a screen tall, so the
 * whole booking flow fits without the frame scrolling inside the page.
 */
export function DemoPage({ locale, content }: DemoPageProps) {
  const contactHref = localizePath(locale, "contact");
  const privacyHref = localizePath(locale, "privacy");

  return (
    <>
      <MicroHero description={content.hero.description} title={content.hero.title} />

      {demoBookingUrl ? (
        <section className="bg-white">
          <iframe
            className="block h-[max(60rem,calc(100svh-4.5rem))] w-full border-0 max-[809px]:h-[72rem]"
            src={demoBookingUrl}
            title={content.calendar.frameTitle}
          />
          <p className={`${shellClass} m-0 border-t border-[var(--color-border-light)] py-5 text-[0.92rem] leading-[1.6] text-[var(--color-muted)]`}>
            {content.fallback.text}{" "}
            <Link className={linkClass} href={contactHref}>
              {content.fallback.linkLabel}
            </Link>
            <br />
            {content.calendar.note}{" "}
            <Link className={linkClass} href={privacyHref}>
              {content.calendar.privacyLinkLabel}
            </Link>
            {" · "}
            <a className={linkClass} href={demoBookingUrl} rel="noopener" target="_blank">
              {content.calendar.openInNewTab}
            </a>
          </p>
        </section>
      ) : (
        <section className={`${shellClass} py-[var(--section-y)]`}>
          <p className="m-0 text-[1.04rem] leading-[1.7] text-[var(--color-muted)]">{content.calendar.unavailable}</p>
          <Link className={`${linkClass} mt-4 inline-block`} href={contactHref}>
            {content.fallback.linkLabel}
          </Link>
        </section>
      )}
    </>
  );
}
