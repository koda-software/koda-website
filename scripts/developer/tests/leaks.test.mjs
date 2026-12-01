import { strict as assert } from 'node:assert';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';

import { findLeaks, gatedInventory } from '../check-leaks.mjs';

const repo = process.cwd();

test('the repository keeps every gated page and screenshot out of public/ and the docs snapshot', () => {
  const inventory = gatedInventory(repo);
  assert.ok(inventory.pages.length > 40, 'the Extensions pages are inventoried');
  // The "Use extensions" pages and their screenshots are public product docs; the rest stay gated.
  assert.ok(inventory.assets.length > 10, 'the Extensions screenshots are inventoried');
  assert.ok(!inventory.pages.some((page) => page.url.endsWith('/extensions')), 'the landing page is public');
  assert.deepEqual(findLeaks(repo, { buildDir: path.join(repo, '.no-build-here') }), []);
});

function fixture() {
  const root = mkdtempSync(path.join(tmpdir(), 'developer-leaks-'));
  const write = (file, body) => {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), body);
  };
  const description = 'A gated page about how the secret package format works in detail.';
  for (const locale of ['en', 'pl']) {
    write(`content/developer/${locale}/extensions/meta.json`, JSON.stringify({ scope: 'extensions', pages: ['index', 'overview', 'install'] }));
    write(`content/developer/${locale}/extensions/index.mdx`, '---\ntitle: Extensions\ndescription: "Public landing."\n---\n');
    write(`content/developer/${locale}/extensions/overview.mdx`, '---\ntitle: Overview\ndescription: "Overview of the section for people with access."\n---\n');
    write(`content/developer/${locale}/extensions/install.mdx`, `---\ntitle: Install\ndescription: "${description}"\n---\n`);
  }
  write('assets/developer/extensions/install/shot.webp', 'gated-bytes');
  write('content/docs-build-manifest.json', JSON.stringify({ urls: ['/docs/en'], files: {} }));
  write('.next/server/app/docs/static.json.body', '[]');
  return { root, write, description };
}

test('a clean fixture has no leaks, and the landing page may link to the first gated page', (t) => {
  const { root, write } = fixture();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  write('.next/server/app/docs/en/developer/extensions.html', '<a href="/docs/en/developer/extensions/overview">Open</a>');
  assert.deepEqual(findLeaks(root), []);
});

test('each kind of leak is caught', (t) => {
  const { root, write, description } = fixture();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  cpSync(path.join(root, 'assets/developer/extensions/install/shot.webp'), path.join(root, 'public/docs/_assets/renamed.webp'));
  write('public/docs/llms.txt', '- [Install](https://www.kodasoft.pl/docs/en/developer/extensions/install)');
  write('content/docs-build-manifest.json', JSON.stringify({ urls: ['/docs/en/developer/extensions/install'], files: { 'content/developer/en/extensions/install.mdx': {} } }));
  write('.next/server/app/docs/static.json.body', JSON.stringify([{ url: '/docs/pl/developer/extensions/install' }]));
  write('.next/server/app/developer-sitemap.xml.body', '<loc>https://x/docs/en/developer/extensions/overview</loc>');
  write('.next/server/app/docs/en/developer/extensions/install.html', '<html></html>');
  write('.next/server/app/docs/en/developer.html', '<a href="/docs/en/developer/extensions/install">x</a>');
  write('.next/server/app/docs/pl/developer.rsc', `"description":"${description}"`);
  write('.next/static/chunks/app.js', `const d = ${JSON.stringify(description)};`);
  write('.next/static/media/shot.123.webp', 'gated-bytes');

  const problems = findLeaks(root).join('\n');
  for (const expected of [
    'public/docs/_assets/renamed.webp: is the gated asset',
    'public/docs/llms.txt: names a gated page',
    'docs snapshot lists /docs/en/developer/extensions/install',
    'docs snapshot covers content/developer/en/extensions/install.mdx',
    'docs/static.json.body: lists a gated page',
    'developer-sitemap.xml.body: lists a gated page',
    '/docs/en/developer/extensions/install.html: a gated page was prerendered',
    '/docs/en/developer.html: names the gated page /docs/en/developer/extensions/install',
    '/docs/pl/developer.rsc: contains gated text',
    'chunks/app.js: contains gated text',
    'media/shot.123.webp: is the gated asset',
  ]) {
    assert.ok(problems.includes(expected), `missing: ${expected}\n${problems}`);
  }
});
