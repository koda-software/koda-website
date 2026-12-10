import Link from "next/link";
import type { BlogUiContent } from "@/content/types";
import { blogIndexPath, categoryPath } from "@/lib/blog/routes";
import type { BlogLocale } from "@/lib/blog/types";
import { BlogSearch } from "./BlogSearch";
import { blogShellClass } from "./primitives";

export type Topic = { slug: string; name: string; count: number };

type TopicBarProps = {
  locale: BlogLocale;
  ui: BlogUiContent;
  topics: Topic[];
  total: number;
  /** The category this page lists; `null` on the index, `undefined` where no topic is current. */
  active?: string | null;
};

/* Chips the height of the search field, wrapping instead of scrolling: seven
   topics fit on one row beside search on a wide screen and fold onto a second
   row below that, so every topic stays visible without a sideways scrollbar.
   On a phone, where wrapping would stack five rows, they stay on one row that
   swipes edge to edge with the scrollbar hidden; the cut-off chip at the edge
   shows there is more. */
const linkClass = "inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[0.88rem] transition-colors";
const idleClass = `${linkClass} font-medium text-[var(--color-muted)] shadow-[inset_0_0_0_1px_rgba(11,17,22,0.12)] hover:text-[var(--color-ink)] hover:shadow-[inset_0_0_0_1px_rgba(11,17,22,0.35)]`;
const currentClass = `${linkClass} bg-[var(--color-ink)] font-semibold text-white`;
const countClass = "text-[0.76rem] font-normal tabular-nums opacity-60";

/**
 * The blog's own navigation: every category with its article count, and search.
 * A bar of its own under the masthead rather than part of it, so it reads as
 * the way around the blog and stays the same on the index and on every archive.
 */
export function TopicBar({ locale, ui, topics, total, active }: TopicBarProps) {
  return (
    <div className="border-b border-[var(--color-border-light)] bg-[var(--color-paper)]">
      <div className={`${blogShellClass} flex flex-wrap items-center gap-x-6 py-2.5`}>
        <nav aria-label={ui.hub.topics} className="flex min-w-0 flex-[999_1_36rem] flex-wrap gap-2 py-2.5 max-[809px]:-mx-[var(--page-gutter)] max-[809px]:flex-nowrap max-[809px]:overflow-x-auto max-[809px]:px-[var(--page-gutter)] max-[809px]:[scrollbar-width:none] max-[809px]:[&::-webkit-scrollbar]:hidden">
          <Link aria-current={active === null ? "page" : undefined} className={active === null ? currentClass : idleClass} href={blogIndexPath(locale)}>
            {ui.labels.allArticles} <span className={countClass}>{total}</span>
          </Link>
          {topics.map((topic) => (
            <Link
              aria-current={active === topic.slug ? "page" : undefined}
              className={active === topic.slug ? currentClass : idleClass}
              href={categoryPath(locale, topic.slug)}
              key={topic.slug}
            >
              {topic.name} <span className={countClass}>{topic.count}</span>
            </Link>
          ))}
        </nav>
        <BlogSearch endpoint={`/api/blog/search/${locale}`} labels={ui.search} />
      </div>
    </div>
  );
}
