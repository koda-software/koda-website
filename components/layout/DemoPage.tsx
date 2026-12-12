import type { Locale } from "@/lib/i18n/config";
import type { ContactFormContent, DemoPageContent } from "@/content/types";
import { ContactForm } from "./ContactForm";
import { DemoBooking } from "./DemoBooking";
import { MicroHero } from "./MicroHero";

type DemoPageProps = {
  locale: Locale;
  content: DemoPageContent;
  /** The contact form shown in place of the calendar when it cannot be loaded. */
  contactForm: ContactFormContent;
};

const shellClass = "mx-auto w-[min(100%,var(--shell-width))] px-[var(--page-gutter)]";

/**
 * The book-a-demo page: our own booking widget straight under the banner. Free
 * times come from Konrad's and Damian's Outlook calendars and the booking
 * creates the Teams meeting in Microsoft 365 (`/api/demo/*`).
 */
export function DemoPage({ locale, content, contactForm }: DemoPageProps) {
  return (
    <>
      <MicroHero description={content.hero.description} title={content.hero.title} />

      <section className="bg-white">
        <div className={`${shellClass} min-h-[30rem] pb-[clamp(2.5rem,5vw,4rem)] pt-[clamp(2rem,4vw,3rem)]`}>
          <DemoBooking content={content.booking} fallbackForm={<ContactForm content={contactForm} locale={locale} />} locale={locale} />
        </div>
      </section>
    </>
  );
}
