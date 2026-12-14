import Link from "next/link";
import { ToolLinkGrid, type ToolLink } from "./ToolPage";
import { toolShellClass } from "./toolPrimitives";

/** Links from a feature page to the blog guides on its topic. Renders nothing when the page has none. */
export function GuideLinksStrip({ title, links, allLabel, allHref }: { title: string; links: ToolLink[]; allLabel: string; allHref: string }) {
  if (!links.length) return null;

  return (
    <section aria-labelledby="guide-strip" className={`${toolShellClass} border-t border-[var(--color-border-light)] py-[clamp(2.5rem,5vw,3.5rem)]`}>
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-4">
        <h2 className="m-0 text-[1.2rem] tracking-[-0.01em] text-[var(--color-ink)]" id="guide-strip">
          {title}
        </h2>
        <Link className="text-[0.98rem] text-[var(--color-blue)] underline underline-offset-4 hover:text-[var(--color-blue-deep)]" href={allHref}>
          {allLabel}
        </Link>
      </div>
      <ToolLinkGrid tools={links} />
    </section>
  );
}
