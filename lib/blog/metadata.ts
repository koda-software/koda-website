import type { Metadata } from "next";
import { absoluteUrl, defaultOgImage, siteConfig, withoutBrandSuffix } from "@/lib/seo/site";
import type { Locale } from "@/lib/i18n/config";
import { blogImagePath, isFileId } from "./images";
import { articleOgImagePath } from "./og-image";
import { getSettings } from "./queries";
import { articlePath, articleSlugsByLocale, blogIndexPath } from "./routes";
import type { ArticleFullRow, BlogLocale } from "./types";

const ogLocale: Record<Locale, string> = {
  en: "en_US",
  pl: "pl_PL",
};

/** Resolves the first usable image field to an absolute proxy URL. */
function resolveOgImage(locale: Locale, ...candidates: Array<string | null | undefined>): string {
  for (const candidate of candidates) {
    if (isFileId(candidate)) {
      return absoluteUrl(blogImagePath(candidate));
    }
  }

  return absoluteUrl(defaultOgImage(locale));
}

/** Cut at a word to what a search result shows (~160 characters); the page itself keeps the full text. */
function truncate(value: string, max = 160) {
  if (value.length <= max) return value;

  const cut = value.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,.;:–—-]+$/, "")}…`;
}

type BlogMetadataInput = {
  locale: BlogLocale;
  title: string;
  description: string;
  path: string;
  image?: string;
  noIndex?: boolean;
  languages?: Record<string, string>;
  article?: {
    publishedTime: string;
    modifiedTime: string;
    authors?: string[];
    tags?: string[];
  };
};

export function createBlogMetadata({
  locale,
  title: rawTitle,
  description,
  path,
  image,
  noIndex,
  languages,
  article,
}: BlogMetadataInput): Metadata {
  const url = absoluteUrl(path);
  const ogImage = image ?? absoluteUrl(defaultOgImage(locale));
  const title = withoutBrandSuffix(rawTitle);

  return {
    title,
    description,
    alternates: {
      canonical: url,
      ...(languages ? { languages } : {}),
    },
    openGraph: {
      title,
      description,
      url,
      siteName: siteConfig.name,
      locale: ogLocale[locale],
      alternateLocale: Object.entries(ogLocale)
        .filter(([key]) => key !== locale)
        .map(([, value]) => value),
      type: article ? "article" : "website",
      ...(article
        ? {
            publishedTime: article.publishedTime,
            modifiedTime: article.modifiedTime,
            authors: article.authors,
            tags: article.tags,
          }
        : {}),
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    robots: noIndex ? { index: false, follow: true } : { index: true, follow: true },
  };
}

/**
 * hreflang map for an article.
 *
 * Localisation collapsed the old translation group into a single record, so
 * variants now come straight off the row (`slug_zrodlowy` + `slugi_i18n`) with
 * no extra request. Locales the article has not been translated into are simply
 * absent, which is what we want in hreflang.
 */
export function getArticleAlternates(article: ArticleFullRow, locale: BlogLocale) {
  const paths = new Map<BlogLocale, string>();

  for (const [variantLocale, slug] of articleSlugsByLocale(article)) {
    paths.set(variantLocale, articlePath(variantLocale, slug));
  }

  // The rendered locale always self-references, even mid-translation.
  paths.set(locale, articlePath(locale, article.slug));

  const languages: Record<string, string> = {};

  for (const [variantLocale, path] of paths) {
    languages[variantLocale] = absoluteUrl(path);
  }

  languages["x-default"] = absoluteUrl(paths.get("en") ?? paths.get(locale) ?? articlePath(locale, article.slug));

  return { paths, languages };
}

/** Absolute hreflang map for a path that exists in both locales. */
export function symmetricAlternates(paths: Record<BlogLocale, string>) {
  return {
    en: absoluteUrl(paths.en),
    pl: absoluteUrl(paths.pl),
    "x-default": absoluteUrl(paths.en),
  };
}

/**
 * The CMS fallback contract for an article page: CMS SEO fields win, editorial
 * fields are the fallback, and the site defaults close the chain.
 */
export function createArticleMetadata(article: ArticleFullRow, locale: BlogLocale): Metadata {
  const { languages } = getArticleAlternates(article, locale);
  const title = article.meta_title ?? article.tytul;
  const description = truncate(article.meta_description ?? article.zajawka ?? "");

  return createBlogMetadata({
    locale,
    title,
    description,
    path: articlePath(locale, article.slug),
    languages,
    // The branded card: cover, title and wordmark (app/og/blog/[locale]/[slug]).
    image: absoluteUrl(articleOgImagePath(locale, article)),
    noIndex: article.noindex === true,
    article: {
      publishedTime: article.data_publikacji,
      modifiedTime: article.updated_at,
      authors: article.autor_nazwa ? [article.autor_nazwa] : undefined,
      tags: article.tagi?.map((tag) => tag.nazwa),
    },
  });
}

/** Shared default OG image for listing and archive pages. */
export async function blogDefaultOgImage(locale: BlogLocale): Promise<string> {
  const settings = await getSettings();
  return resolveOgImage(locale, settings?.domyslny_og_image);
}

export function blogCanonical(locale: BlogLocale) {
  return absoluteUrl(blogIndexPath(locale));
}

export { truncate as truncateDescription };
