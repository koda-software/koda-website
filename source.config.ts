import { applyMdxPreset, defineConfig, defineDocs, frontmatterSchema } from 'fumadocs-mdx/config';

export const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    schema: frontmatterSchema.extend({
      // A shorter label for the sidebar when the page title is long (lib/docs/source.ts).
      // Reuses the optional-string schema of `description` so no zod import is needed.
      sidebarTitle: frontmatterSchema.shape.description,
    }),
    // Plain Markdown of every page, served to Opero's assistant (Kajtek) at
    // /docs/{locale}/md/… and listed in /docs/{locale}/assistant-index.json.
    postprocess: { includeProcessedMarkdown: true },
  },
});

/**
 * The developer portal (/docs/{locale}/developer). A collection of its own so its pages never
 * reach the product `source`, and with it the sidebar, static.json, the sitemaps, llms.txt,
 * Algolia and the docs snapshot. Gated sections declare `"scope"` in their meta.json
 * (lib/developer/sections.ts).
 */
export const developer = defineDocs({
  dir: 'content/developer',
  docs: {
    // Images stay plain URLs to the gated asset route. The default turns them into imports,
    // which would copy every screenshot into the public /_next/static/media.
    mdxOptions: applyMdxPreset({ remarkImageOptions: false }),
  },
  // Only the locale folders' meta.json files. content/developer/data holds generator input
  // (the rule-step snapshot), which is not a page tree meta file.
  meta: { files: ['en/**/meta.json', 'pl/**/meta.json'] },
});

export default defineConfig();
