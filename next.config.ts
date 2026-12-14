import { readdirSync } from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";
import { createMDX } from "fumadocs-mdx/next";

/**
 * The Opero guide's chapters were renumbered and renamed when the docs moved here
 * (03-praca-na-danych/historia-zmian is now 05-rekordy/historia-zmian), and Google still
 * crawls the old addresses. Page names are unique across chapters and the same in both
 * languages, so each page's old address under any other chapter moves to its current one.
 * Chapter 09-moduly nests a folder per module (09-moduly/ksiegowosc/faktury-sprzedazy);
 * its pages used to sit directly under 09-moduly-gotowe, 08-raporty-i-dokumenty and
 * 10-integracje, and the same rule moves those addresses. Kajtek's Markdown copies
 * (/docs/:locale/md/opero/...) move the same way.
 */
function movedGuideRedirects() {
  const guide = path.join(process.cwd(), "content/docs/pl/opero");
  const chapters = readdirSync(guide, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
  // Every page under a chapter, at any depth: its chapter and its path below the guide.
  const pagesIn = (dir: string): string[] =>
    readdirSync(path.join(guide, dir), { withFileTypes: true }).flatMap((entry) =>
      entry.isDirectory()
        ? pagesIn(`${dir}/${entry.name}`)
        : entry.name.endsWith(".mdx") && entry.name !== "index.mdx"
          ? [`${dir}/${entry.name.replace(/\.mdx$/, "")}`]
          : [],
    );
  const pages = chapters.flatMap((chapter) =>
    pagesIn(chapter).map((current) => ({ chapter, page: current.split("/").pop()!, current })),
  );
  // Chapters with a page of their own (an index.mdx) keep their address.
  const chapterPages = chapters.filter((chapter) =>
    readdirSync(path.join(guide, chapter)).includes("index.mdx"),
  );
  // Old pages that were renamed as well as moved.
  const renamed = [
    { old: "karta-rekordu", current: "05-rekordy/formularz-rekordu" },
    { old: "rejestr-rekordow", current: "04-listy-rekordow/lista-rekordow" },
  ];
  // Chapters that were renamed: their own address moves to the new chapter's page.
  const renamedChapters = [{ old: "09-moduly-gotowe", current: "09-moduly" }];
  // The lookahead sees the rest of the path, so "not this chapter" ends in its slash.
  const oldChapter = (current: string) => `:chapter((?!${current}/)\\d{2}-[a-z0-9-]+)`;
  const anyChapter = ":chapter(\\d{2}-[a-z0-9-]+)";
  const bases = ["/docs/:locale(en|pl)/opero", "/docs/:locale(en|pl)/md/opero"];
  const target = (base: string) => base.replace(":locale(en|pl)", ":locale");

  return [
    ...bases.flatMap((base) => [
      ...pages.map(({ chapter, page, current }) => ({
        source: `${base}/${oldChapter(chapter)}/${page}`,
        destination: `${target(base)}/${current}`,
        permanent: true,
      })),
      ...renamed.map(({ old, current }) => ({
        source: `${base}/${anyChapter}/${old}`,
        destination: `${target(base)}/${current}`,
        permanent: true,
      })),
    ]),
    // A module folder inside a chapter (09-moduly/ksiegowosc) has no page of its own: its address
    // opens the chapter's page. Temporary, so a module can get its own page later.
    ...chapterPages.flatMap((chapter) =>
      readdirSync(path.join(guide, chapter), { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .filter((entry) => !readdirSync(path.join(guide, chapter, entry.name)).includes("index.mdx"))
        .map((entry) => ({
          source: `/docs/:locale(en|pl)/opero/${chapter}/${entry.name}`,
          destination: `/docs/:locale/opero/${chapter}`,
          permanent: false,
        })),
    ),
    ...renamedChapters.map(({ old, current }) => ({
      source: `/docs/:locale(en|pl)/opero/${old}`,
      destination: `/docs/:locale/opero/${current}`,
      permanent: true,
    })),
    // Chapters without a page of their own, old or current: their address goes to the guide's start.
    {
      source: `/docs/:locale(en|pl)/opero/:chapter((?!(?:${chapterPages.join("|")})/?$)\\d{2}-[a-z0-9-]+)`,
      destination: "/docs/:locale/opero",
      permanent: true,
    },
  ];
}

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  // The gated developer portal screenshots live outside public/ (D14) and are read from disk by
  // their route, which the file tracer cannot see through a computed path.
  outputFileTracingIncludes: {
    "/docs/developer/**": ["./assets/developer/**/*"],
  },
  env: {
    // Read by lib/deploy-rotation.ts. Written into the bundle here, so a page regenerated
    // after the build still picks the same promo as the page built with it. The deployment
    // id changes on every deploy, a redeploy of the same commit included.
    DEPLOY_SEED: process.env.VERCEL_DEPLOYMENT_ID ?? process.env.VERCEL_GIT_COMMIT_SHA ?? String(Date.now()),
  },
  experimental: {
    // Prerendering the blog calls the Opero API for every page. Next defaults to
    // one worker per core (23 here), which bursts hundreds of requests at the
    // origin and gets 503s back from its nginx. Fewer, busier workers keep the
    // build well inside what the API absorbs; combined with the in-process
    // concurrency cap in lib/blog/opero.ts this holds requests to a trickle.
    staticGenerationMinPagesPerWorker: 40,
    staticGenerationMaxConcurrency: 4,
    staticGenerationRetryCount: 2,
  },
  webpack(config, { dev }) {
    // Vercel restores webpack's filesystem cache from the previous deploy. webpack cannot
    // track fumadocs-mdx's build dependencies ("Build dependencies behind this expression
    // are ignored"), so after a dependency change the stale cache crashed the compile
    // ("Cannot read properties of undefined (reading 'length')", aada5b8 and 77ab403).
    // Production builds on Vercel compile from scratch instead (about 25 s); local and
    // dev builds keep the cache.
    if (!dev && process.env.VERCEL) config.cache = false;
    return config;
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "kodasoft.pl",
          },
        ],
        destination: "https://www.kodasoft.pl/:path*",
        permanent: true,
      },
      // The Polish homepage moved from /pl to the root (lib/i18n/config.ts rootLocale).
      // /pl was indexed, so it hands its signals to / instead of serving a duplicate.
      {
        source: "/pl",
        destination: "/",
        permanent: true,
      },
      // /docs picks a language. The docs app's i18n proxy and the SaaS edge used to do this.
      // Temporary, so browsers don't pin one language. Same test as the "/" redirect in vercel.json.
      {
        source: "/docs",
        has: [
          {
            type: "header",
            key: "accept-language",
            value: "(^|.*,\\s*)pl(?:-|;|,|$).*",
          },
        ],
        destination: "/docs/pl",
        permanent: false,
      },
      {
        source: "/docs",
        destination: "/docs/en",
        permanent: false,
      },
      // Old /docs/<locale>/docs/… URLs, kept from the docs app.
      {
        source: "/docs/:locale(en|pl)/docs",
        destination: "/docs/:locale",
        permanent: true,
      },
      {
        source: "/docs/:locale(en|pl)/docs/:path*",
        destination: "/docs/:locale/:path*",
        permanent: true,
      },
      // The docs app also served the guide and the API reference without the /docs prefix.
      {
        source: "/:locale(en|pl)/opero/:chapter(\\d{2}-[a-z0-9-]+)/:path*",
        destination: "/docs/:locale/opero/:chapter/:path*",
        permanent: true,
      },
      {
        source: "/:locale(en|pl)/api/:path*",
        destination: "/docs/:locale/api/:path*",
        permanent: true,
      },
      // Opero's "Open documentation" button (company API tokens page) links to /en/docs.
      {
        source: "/:locale(en|pl)/docs",
        destination: "/docs/:locale",
        permanent: true,
      },
      {
        source: "/:locale(en|pl)/docs/:path*",
        destination: "/docs/:locale/:path*",
        permanent: true,
      },
      ...movedGuideRedirects(),
      // The Extensions docs moved into the developer portal (D16), except the section's index and its
      // "Use extensions" and marketplace pages, which stayed in the product docs at /docs/:locale/extensions.
      {
        source:
          "/docs/:locale(en|pl)/extensions/:path((?!(?:install|after-install|upgrade-and-uninstall|marketplace|marketplace-admin)$).+)",
        destination: "/docs/:locale/developer/extensions/:path",
        permanent: true,
      },
      // ...and those pages' portal URLs point back at them.
      {
        source:
          "/docs/:locale(en|pl)/developer/extensions/:page(install|after-install|upgrade-and-uninstall|marketplace|marketplace-admin)",
        destination: "/docs/:locale/extensions/:page",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        // The SaaS edge added these to every docs response. Keep them after the move.
        source: "/docs/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};

// Compiles content/docs (MDX + meta.json) into .source/, imported as `collections/server`.
const withMDX = createMDX();

export default withMDX(nextConfig);
