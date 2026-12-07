#!/usr/bin/env node
// After a page is retitled: rewrites link text that still uses a page's old title.
//   - list items that are only a link ("- [Old title](/docs/en/opero/...)"), e.g. Related lists and opero/index.mdx;
//   - any link whose text equals the target page's title in git HEAD (prose links).
// Usage (from the koda-website root): node .claude/skills/opero-docs/scripts/sync-titles.mjs
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { SITE } from './config.mjs';

const DOCS = path.join(SITE, 'content/docs');
const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const file = path.join(dir, name);
  if (statSync(file).isDirectory()) return name === 'api' ? [] : walk(file);
  return file.endsWith('.mdx') ? [file] : [];
});
const titleOf = (text) => text.match(/^title:\s*"?(.*?)"?\s*$/m)?.[1];
const cache = new Map();
function titles(locale, page) {
  const key = `${locale}/${page}`;
  if (cache.has(key)) return cache.get(key);
  let file = path.join(DOCS, locale, `${page}.mdx`);
  if (!existsSync(file)) file = path.join(DOCS, locale, page, 'index.mdx');
  let result = null;
  if (existsSync(file)) {
    let old = null;
    try { old = titleOf(execFileSync('git', ['show', `HEAD:${path.relative(SITE, file).replaceAll('\\', '/')}`], { cwd: SITE, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })); } catch {}
    result = { current: titleOf(readFileSync(file, 'utf8')), old };
  }
  cache.set(key, result);
  return result;
}

let changed = 0;
for (const file of [...walk(path.join(DOCS, 'en')), ...walk(path.join(DOCS, 'pl'))]) {
  const before = readFileSync(file, 'utf8');
  let after = before.replace(/^- \[([^\]]+)\]\(\/docs\/(en|pl)\/((?:opero|extensions)\/[^)#\s]+)\)/gm, (all, text, locale, page) => {
    const t = titles(locale, page);
    return t?.current && t.current !== text ? (changed++, `- [${t.current}](/docs/${locale}/${page})`) : all;
  });
  after = after.replace(/\[([^\]]+)\]\(\/docs\/(en|pl)\/((?:opero|extensions)\/[^)#\s]+)(#[^)\s]*)?\)/g, (all, text, locale, page, hash) => {
    const t = titles(locale, page);
    return t?.old && t.current && text === t.old && t.old !== t.current ? (changed++, `[${t.current}](/docs/${locale}/${page}${hash ?? ''})`) : all;
  });
  if (after !== before) { writeFileSync(file, after); console.log(path.relative(SITE, file)); }
}
console.log(`[opero-docs] ${changed} link texts updated`);
