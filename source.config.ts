import { applyMdxPreset, defineConfig, defineDocs } from 'fumadocs-mdx/config';

export const docs = defineDocs({
  dir: 'content/docs',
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
});

export default defineConfig();
