import Link from "next/link";
import type { Locale } from "@/lib/i18n/config";
import { localizePath } from "@/lib/i18n/routes";
import type { DemoPageContent } from "@/content/types";
import { demoBookingUrl } from "@/content/booking";
import { MicroHero } from "./MicroHero";
import { TwoTone } from "@/components/landing/TwoTone";

type DemoPageProps = {
  locale: Locale;
  content: DemoPageContent;
};

const shellClass = "mx-auto w-[min(100%,var(--shell-width))] px-[var(--page-gutter)]";
const sectionClass = `${shellClass} py-[var(--section-y)]`;
const bodyClass = "m-0 text-[1.04rem] leading-[1.7] text-[var(--color-muted)]";
const linkClass = "font-semibold text-[var(--color-ink)] underline decoration-[rgba(2,2,13,0.25)] underline-offset-4 transition-colors duration-150 hover:text-[var(--color-blue)]";

/**
 * The calendar is Microsoft's own booking page in an iframe: availability,
 * the booking form, the confirmation email and the Teams link all come from
 * Bookings, so nothing about the booking passes through this site.
 */
export function DemoPage({ locale, content }: DemoPageProps) {
  const contactHref = localizePath(locale, "contact");
  const privacyHref = localizePath(locale, "privacy");

  return (
    <>
      <MicroHero description={content.hero.description} title={content.hero.title} />

      <section className={`${sectionClass} grid grid-cols-[minmax(0,0.62fr)_minmax(0,1fr)] gap-14 max-[980px]:grid-cols-1`}>
        <div>
          <h2 className="m-0 text-[2.5rem] leading-[1.1] text-[var(--color-ink)] max-[809px]:text-[1.75rem]">
            <TwoTone text={content.expect.title} />
          </h2>
          <ol className="mt-8 grid list-none gap-6 p-0">
            {content.expect.items.map((item, index) => (
              <li className="grid grid-cols-[2.25rem_1fr] gap-4" key={item.title}>
                <span className="grid h-9 w-9 place-items-center rounded-full border border-[rgba(2,2,13,0.12)] text-[0.95rem] font-semibold text-[var(--color-ink)]" aria-hidden="true">
                  {index + 1}
                </span>
                <div>
                  <h3 className="m-0 text-[1.15rem] text-[var(--color-ink)]">{item.title}</h3>
                  <p className={`${bodyClass} mt-1.5`}>{item.description}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className={`${bodyClass} mt-10 border-t border-[rgba(2,2,13,0.12)] pt-7`}>
            {content.fallback.text}{" "}
            <Link className={linkClass} href={contactHref}>
              {content.fallback.linkLabel}
            </Link>
          </p>
        </div>

        <div className="min-w-0 max-[980px]:order-first">
          {demoBookingUrl ? (
            <>
              <div className="overflow-hidden rounded-[var(--radius-panel)] border border-[rgba(2,2,13,0.1)] bg-[var(--color-paper)] shadow-[0_18px_48px_rgba(2,2,13,0.05)]">
                <iframe
                  className="block h-[1000px] w-full border-0 max-[809px]:h-[1150px]"
                  src={demoBookingUrl}
                  title={content.calendar.frameTitle}
                  loading="lazy"
                />
              </div>
              <p className="mt-4 text-[0.92rem] leading-[1.6] text-[var(--color-muted)]">
                {content.calendar.note}{" "}
                <Link className={linkClass} href={privacyHref}>
                  {content.calendar.privacyLinkLabel}
                </Link>
                {" · "}
                <a className={linkClass} href={demoBookingUrl} rel="noopener" target="_blank">
                  {content.calendar.openInNewTab}
                </a>
              </p>
            </>
          ) : (
            <div className="rounded-[var(--radius-panel)] border border-[rgba(2,2,13,0.1)] bg-[var(--color-paper)] p-7">
              <p className={bodyClass}>{content.calendar.unavailable}</p>
              <Link className={`${linkClass} mt-4 inline-block`} href={contactHref}>
                {content.fallback.linkLabel}
              </Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
