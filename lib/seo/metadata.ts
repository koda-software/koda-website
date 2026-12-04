import type { Metadata } from "next";
import type { Locale } from "@/lib/i18n/config";
import { getFeatureAlternatePaths, localizeFeaturePath, type FeatureKey } from "@/lib/i18n/features";
import { getAlternatePaths, localizePath, type PageKey } from "@/lib/i18n/routes";
import { getToolAlternatePaths, localizeToolPath, type ToolKey } from "@/lib/i18n/tools";
import { absoluteUrl, siteConfig } from "./site";

const ogLocale: Record<Locale, string> = {
  en: "en_US",
  pl: "pl_PL",
};

export type PageSeoInput = {
  locale: Locale;
  page: PageKey;
  title: string;
  description: string;
  noIndex?: boolean;
};

export type FeatureSeoInput = {
  locale: Locale;
  feature: FeatureKey;
  title: string;
  description: string;
};

export function createPageMetadata({ locale, page, title, description, noIndex }: PageSeoInput): Metadata {
  return buildMetadata({
    locale,
    path: localizePath(locale, page),
    alternates: getAlternatePaths(page),
    title,
    description,
    noIndex,
  });
}

/** Same envelope as `createPageMetadata`, for the feature pages nested under /opero. */
export function createFeaturePageMetadata({ locale, feature, title, description }: FeatureSeoInput): Metadata {
  return buildMetadata({
    locale,
    path: localizeFeaturePath(locale, feature),
    alternates: getFeatureAlternatePaths(feature),
    title,
    description,
  });
}

/** Same envelope again, for the free tools nested under /tools and /narzedzia. */
export function createToolPageMetadata({ locale, tool, title, description }: { locale: Locale; tool: ToolKey; title: string; description: string }): Metadata {
  return buildMetadata({
    locale,
    path: localizeToolPath(locale, tool),
    alternates: getToolAlternatePaths(tool),
    title,
    description,
  });
}

/**
 * A glossary entry or the glossary index. Polish only, so the alternates name the page itself
 * for Polish and as x-default rather than pointing English readers at a page that does not exist.
 */
export function createGlossaryMetadata({ path, title, description }: { path: string; title: string; description: string }): Metadata {
  return buildMetadata({
    locale: "pl",
    path,
    alternates: { pl: path, "x-default": path },
    title,
    description,
  });
}

/**
 * A use-case page or the use-case hub. Polish only, like the glossary. `noIndex` carries a draft
 * page, and the hub while it lists too few pages to be worth a search result.
 */
export function createUseCaseMetadata({ path, title, description, noIndex }: { path: string; title: string; description: string; noIndex?: boolean }): Metadata {
  return buildMetadata({
    locale: "pl",
    path,
    alternates: { pl: path, "x-default": path },
    title,
    description,
    noIndex,
  });
}

function buildMetadata({
  locale,
  path,
  alternates,
  title,
  description,
  noIndex,
}: {
  locale: Locale;
  path: string;
  alternates: Partial<Record<Locale | "x-default", string>>;
  title: string;
  description: string;
  noIndex?: boolean;
}): Metadata {
  const languages = Object.fromEntries(
    Object.entries(alternates).map(([key, value]) => [key, absoluteUrl(value)]),
  );

  return {
    // Spelled out rather than left to the layout's title template: the English
    // homepage sits in the same segment as its root layout, and a template only
    // reaches pages below the layout that defines it.
    title: { absolute: `${title} | ${siteConfig.titleSuffix}` },
    description,
    alternates: {
      canonical: absoluteUrl(path),
      languages,
    },
    openGraph: {
      title,
      description,
      url: absoluteUrl(path),
      siteName: siteConfig.name,
      locale: ogLocale[locale],
      alternateLocale: Object.entries(ogLocale)
        .filter(([key]) => key !== locale)
        .map(([, value]) => value),
      type: "website",
      images: [
        {
          url: absoluteUrl(siteConfig.defaultOgImage),
          width: 1200,
          height: 630,
          alt: `${siteConfig.name} ${locale === "pl" ? "i" : "and"} ${siteConfig.productName}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [absoluteUrl(siteConfig.defaultOgImage)],
    },
    robots: noIndex
      ? {
          index: false,
          follow: true,
        }
      : {
          index: true,
          follow: true,
        },
  };
}
