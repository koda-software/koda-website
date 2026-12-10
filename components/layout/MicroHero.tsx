import type { ReactNode } from "react";
import { HeroTitle } from "@/components/landing/LandingPrimitives";

type MicroHeroProps = {
  title: string;
  description?: string;
  /** Above the title: a breadcrumb or a short label. */
  breadcrumb?: ReactNode;
  /** Below the copy, e.g. jump links. */
  children?: ReactNode;
  /** "narrow" lines the copy up with a 1100px column such as the tools' (`toolShellClass`). */
  width?: "page" | "narrow";
};

/**
 * The banner for working pages - demo booking, contact, the tools - where the
 * visitor came to do something, not to be persuaded. A landing banner fills
 * most of the first screen with a photo and a staggered reveal; this one is a
 * short dark band that clears the fixed header (whose white text needs the
 * dark ground), names the page and gets out of the way. No photo, no
 * animation, no buttons: the page's own content is the call to action.
 */
export function MicroHero({ title, description, breadcrumb, children, width = "page" }: MicroHeroProps) {
  const shell = width === "narrow" ? "w-[min(100%,calc(1100px-2*var(--page-gutter)))]" : "w-[min(100%,var(--shell-width))]";

  return (
    <section className="relative isolate overflow-hidden bg-[var(--color-surface-dark)] [background-image:var(--gradient-hero)] px-[var(--page-gutter)] pb-[clamp(2.25rem,4vw,3rem)] pt-[clamp(6.5rem,9vw,7.75rem)] text-white">
      <div className={`mx-auto ${shell}`}>
        <div className="max-w-[820px]">
          {breadcrumb ? <div className="mb-4 text-[0.92rem] text-white/60 print:hidden">{breadcrumb}</div> : null}
          <HeroTitle scale="micro" title={title} />
          {description ? (
            <p className="mb-0 mt-4 max-w-[720px] font-display text-[1.08rem] font-light leading-[1.6] text-white/72 max-[809px]:text-[1rem]">
              {description}
            </p>
          ) : null}
        </div>
        {children ? <div className="mt-6 min-w-0">{children}</div> : null}
      </div>
    </section>
  );
}
