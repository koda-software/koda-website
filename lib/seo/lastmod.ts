import dates from "./sitemap-lastmod.json";

const lastmodByFile: Record<string, string> = dates;

/**
 * The newest date among the given content files (repo-relative paths), as written by
 * scripts/sitemap-lastmod.mjs. Undefined when none of them is in the map, so a page
 * the script has not seen yet gets no <lastmod> rather than a made-up one.
 */
export function lastmodOf(...files: string[]): string | undefined {
  return files
    .map((file) => lastmodByFile[file])
    .filter((date): date is string => Boolean(date))
    .sort()
    .at(-1);
}
