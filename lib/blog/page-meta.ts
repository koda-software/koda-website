import type { Metadata } from "next";
import { blogBundle } from "./bundle";
import { fillTemplate } from "./format";
import { blogDefaultOgImage, createArticleMetadata, createBlogMetadata, symmetricAlternates, truncateDescription } from "./metadata";
import { getArticleBySlug, getAuthorBySlug, getCategoryBySlug, getTagBySlug } from "./queries";
import { authorPath, blogIndexPath, blogPagePath, categoryPath, tagPath } from "./routes";
import { tiptapPlainText } from "./tiptap";
import type { BlogLocale } from "./types";

/**
 * `generateMetadata` bodies for every blog route. Listing and archive pages use
 * the root layout's title template, as do article pages. The CMS title
 * suffix setting (`sufiks_title`) is no longer used.
 */

/**
 * A CMS description, padded when it is a single short line (most tag descriptions are under 100
 * characters): the first of `fallbacks` that brings it to 110–160 characters is added after it.
 */
function describe(own: string | null | undefined, fallbacks: string[]) {
  const text = own?.trim();
  if (!text) return truncateDescription(fallbacks[0]);
  if (text.length >= 110) return truncateDescription(text);

  const sentence = /[.!?…]$/.test(text) ? text : `${text}.`;
  const fitting = fallbacks.map((fallback) => `${sentence} ${fallback}`).filter((value) => value.length <= 160);
  return fitting.find((value) => value.length >= 110) ?? fitting.sort((a, b) => b.length - a.length)[0] ?? text;
}

/** The template sentence with the topic line, then each on its own. */
function fallbacksFor(ui: ReturnType<typeof blogBundle>["ui"], template: string, name: string) {
  const sentence = fillTemplate(template, { name });
  const topics = ui.seoTemplates.descriptionTopics;
  return [`${sentence} ${topics}`, sentence, topics];
}

export async function blogIndexMetadata(locale: BlogLocale, page = 1): Promise<Metadata> {
  const { ui } = blogBundle(locale);
  const isFirstPage = page <= 1;

  return createBlogMetadata({
    locale,
    title: isFirstPage ? ui.seo.title : fillTemplate(ui.seoTemplates.pageTitle, { title: ui.seo.title, page }),
    description: isFirstPage
      ? ui.seo.description
      : truncateDescription(fillTemplate(ui.seoTemplates.pageDescription, { description: ui.seo.description, page })),
    path: blogPagePath(locale, page),
    // Paginated pages are self-canonical and carry no cross-language twin.
    languages: isFirstPage ? symmetricAlternates({ en: blogIndexPath("en"), pl: blogIndexPath("pl") }) : undefined,
    // Pages 2..n only repeat article teasers: crawlers follow them, search shows the articles.
    noIndex: !isFirstPage,
    image: await blogDefaultOgImage(locale),
  });
}

export async function blogCategoryMetadata(locale: BlogLocale, slug: string): Promise<Metadata> {
  const { ui } = blogBundle(locale);
  const category = await getCategoryBySlug(slug, locale);

  // A slug from another locale redirects, so only the canonical one gets metadata.
  if (!category || category.slug !== slug) return {};

  const name = category.nazwa;

  return createBlogMetadata({
    locale,
    title: category.meta_title ?? fillTemplate(ui.seoTemplates.categoryTitle, { name }),
    description: describe(
      category.meta_description ?? category.opis,
      fallbacksFor(ui, ui.seoTemplates.categoryDescription, name),
    ),
    path: categoryPath(locale, slug),
    languages: symmetricAlternates({ en: categoryPath("en", category.slugs.en), pl: categoryPath("pl", category.slugs.pl) }),
    noIndex: category.noindex === true,
    image: await blogDefaultOgImage(locale),
  });
}

export async function blogTagMetadata(locale: BlogLocale, slug: string): Promise<Metadata> {
  const { ui } = blogBundle(locale);
  const tag = await getTagBySlug(slug, locale);

  if (!tag || tag.slug !== slug) return {};

  const name = tag.nazwa;

  return createBlogMetadata({
    locale,
    title: fillTemplate(ui.seoTemplates.tagTitle, { name }),
    description: describe(tag.opis, fallbacksFor(ui, ui.seoTemplates.tagDescription, name)),
    path: tagPath(locale, slug),
    languages: symmetricAlternates({ en: tagPath("en", tag.slugs.en), pl: tagPath("pl", tag.slugs.pl) }),
    // Tag pages are thin lists of teasers that competed with the articles in search, so they are
    // never indexed; crawlers still follow them to the articles.
    noIndex: true,
    image: await blogDefaultOgImage(locale),
  });
}

export async function blogAuthorMetadata(locale: BlogLocale, slug: string): Promise<Metadata> {
  const { ui } = blogBundle(locale);
  const author = await getAuthorBySlug(slug, locale);

  // An inactive author renders the 404 page, so nothing about them may leak into its head.
  if (!author || author.aktywny === false || author.slug !== slug) return {};

  const name = author.imie_nazwisko;
  const bio = tiptapPlainText(author.bio);

  return createBlogMetadata({
    locale,
    title: fillTemplate(ui.seoTemplates.authorTitle, { name }),
    description: describe(bio, fallbacksFor(ui, ui.seoTemplates.authorDescription, name)),
    path: authorPath(locale, slug),
    languages: symmetricAlternates({ en: authorPath("en", author.slugs.en), pl: authorPath("pl", author.slugs.pl) }),
    // Author pages list the same teasers as the index, so they stay out of search but are followed.
    noIndex: true,
    image: await blogDefaultOgImage(locale),
  });
}

export async function blogArticleMetadata(locale: BlogLocale, slug: string): Promise<Metadata> {
  const article = await getArticleBySlug(slug, locale);

  // A missing article renders the 404 page, which carries its own metadata.
  if (!article) return {};

  return createArticleMetadata(article, locale);
}
