// Fails when a gated developer portal page or screenshot reaches anything public: public/, the docs
// snapshot, the sitemaps, static.json, llms.txt, or the static build output (prerendered pages and
// client chunks). Runs after `next build` (postbuild) and from scripts/developer/tests.
// Plan: vault opero/extensions/extensions-developer-portal-plan.md, D13/D14.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const locales = ['en', 'pl'];
const sha256 = (buffer) => createHash('sha256').update(buffer).digest('hex');

function walk(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    if (entry.isSymbolicLink()) return [];
    return entry.isDirectory() ? walk(file) : [file];
  });
}

function frontmatterDescription(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const line = match?.[1].split(/\r?\n/).find((item) => item.startsWith('description:'));
  if (!line) return undefined;
  const value = line.slice('description:'.length).trim();
  return value.startsWith('"') ? JSON.parse(value) : value.replace(/^'|'$/g, '');
}

/** The gated pages (URL, description), the URL each landing page links to, and the gated screenshots. */
export function gatedInventory(root) {
  const contentRoot = path.join(root, 'content/developer');
  const pages = [];
  const entryUrls = new Set();
  const sections = new Set();

  for (const locale of locales) {
    const localeRoot = path.join(contentRoot, locale);
    if (!existsSync(localeRoot)) continue;
    for (const section of readdirSync(localeRoot, { withFileTypes: true }).filter((entry) => entry.isDirectory())) {
      const metaFile = path.join(localeRoot, section.name, 'meta.json');
      const meta = existsSync(metaFile) ? JSON.parse(readFileSync(metaFile, 'utf8')) : {};
      if (!meta.scope) continue;
      sections.add(section.name);
      const sectionRoot = path.join(localeRoot, section.name);
      const first = (meta.pages ?? []).find((item) => item !== 'index' && !item.startsWith('---') && !item.startsWith('...'));
      if (first) entryUrls.add(`/docs/${locale}/developer/${section.name}/${first}`);
      for (const file of walk(sectionRoot).filter((item) => /\.mdx?$/.test(item))) {
        const slug = path.relative(sectionRoot, file).replaceAll('\\', '/').replace(/\.mdx?$/, '').replace(/(^|\/)index$/, '');
        if (!slug) continue; // the section's public landing page
        pages.push({
          url: `/docs/${locale}/developer/${section.name}/${slug}`,
          description: frontmatterDescription(readFileSync(file, 'utf8')),
        });
      }
    }
  }

  const assets = [...sections].flatMap((section) =>
    walk(path.join(root, 'assets/developer', section)).map((file) => ({ file, sha256: sha256(readFileSync(file)) })),
  );

  return { sections: [...sections], pages, entryUrls, assets };
}

const escapeHtml = (value) =>
  value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll("'", '&#x27;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

/** Every problem found; an empty list means nothing gated is public. */
export function findLeaks(root, { buildDir = path.join(root, '.next') } = {}) {
  const inventory = gatedInventory(root);
  const problems = [];
  const gatedPrefixes = locales.flatMap((locale) => inventory.sections.map((section) => `/docs/${locale}/developer/${section}/`));
  const assetHashes = new Map(inventory.assets.map((asset) => [asset.sha256, asset.file]));
  const descriptions = inventory.pages
    .map((page) => page.description)
    .filter((text) => text && text.length >= 40)
    .flatMap((text) => [text, escapeHtml(text), JSON.stringify(text).slice(1, -1)]);
  const linkedUrls = inventory.pages.map((page) => page.url).filter((url) => !inventory.entryUrls.has(url));
  const mentionsGatedUrl = (text, urls) => urls.find((url) => new RegExp(`${url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![a-z0-9-])`).test(text));

  // public/: no gated screenshot under any name, no gated URL in a text file.
  for (const file of walk(path.join(root, 'public'))) {
    const body = readFileSync(file);
    const asset = assetHashes.get(sha256(body));
    if (asset) problems.push(`${file}: is the gated asset ${asset}`);
    if (/\.(txt|xml|json|html?)$/.test(file)) {
      const leaked = gatedPrefixes.find((prefix) => body.toString('utf8').includes(prefix));
      if (leaked) problems.push(`${file}: names a gated page under ${leaked}`);
    }
  }

  // The docs snapshot never covers the portal.
  const manifestFile = path.join(root, 'content/docs-build-manifest.json');
  if (existsSync(manifestFile)) {
    const manifest = JSON.parse(readFileSync(manifestFile, 'utf8'));
    for (const url of manifest.urls ?? []) if (url.includes('/developer')) problems.push(`docs snapshot lists ${url}`);
    for (const file of Object.keys(manifest.files ?? {})) if (file.startsWith('content/developer/')) problems.push(`docs snapshot covers ${file}`);
  }

  if (!existsSync(buildDir)) return problems;

  const serverApp = path.join(buildDir, 'server/app');
  // Search, sitemaps and llms.txt: nothing under a gated section, not even its first page.
  for (const name of ['docs/static.json.body', 'docs-sitemap.xml.body', 'docs/sitemap.xml.body', 'developer-sitemap.xml.body', 'llms.txt.body', 'sitemap.xml.body']) {
    const file = path.join(serverApp, name);
    if (!existsSync(file)) continue;
    const leaked = gatedPrefixes.find((prefix) => readFileSync(file, 'utf8').includes(prefix));
    if (leaked) problems.push(`${name}: lists a gated page under ${leaked}`);
  }

  for (const file of walk(serverApp)) {
    const relative = `/${path.relative(serverApp, file).replaceAll('\\', '/')}`;
    if (!/\.(html|rsc|body|meta|prefetch\.rsc)$/.test(file) && !relative.includes('.segments/')) continue;
    if (gatedPrefixes.some((prefix) => relative.startsWith(prefix))) {
      problems.push(`${relative}: a gated page was prerendered`);
      continue;
    }
    if (statSync(file).size > 20_000_000) continue;
    const body = readFileSync(file, 'utf8');
    const url = mentionsGatedUrl(body, linkedUrls);
    if (url) problems.push(`${relative}: names the gated page ${url}`);
    const text = descriptions.find((item) => body.includes(item));
    if (text) problems.push(`${relative}: contains gated text "${text.slice(0, 60)}…"`);
  }

  for (const file of walk(path.join(buildDir, 'static'))) {
    const bytes = readFileSync(file);
    const asset = assetHashes.get(sha256(bytes));
    if (asset) problems.push(`${file}: is the gated asset ${asset}`);
    if (!/\.(js|json|html|txt|css)$/.test(file)) continue;
    const body = bytes.toString('utf8');
    const text = descriptions.find((item) => body.includes(item));
    if (text) problems.push(`${file}: contains gated text "${text.slice(0, 60)}…"`);
  }

  return problems;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const root = process.cwd();
  const problems = findLeaks(root);
  const { pages, assets } = gatedInventory(root);
  if (problems.length) {
    console.error(`[developer] gated content is public:\n${problems.join('\n')}`);
    process.exit(1);
  }
  console.log(`[developer] no leaks: ${pages.length} gated pages and ${assets.length} gated assets stay private.`);
}
