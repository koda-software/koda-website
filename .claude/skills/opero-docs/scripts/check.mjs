#!/usr/bin/env node
// Checks Opero docs pages for the mistakes that break pages or mislead readers and Kajtek.
// Usage (from the koda-website root):
//   node .claude/skills/opero-docs/scripts/check.mjs                 every page under content/docs/{en,pl} (not api/)
//   node .claude/skills/opero-docs/scripts/check.mjs <file.mdx> ...  only these pages (and their twins)
// Exit code 1 when an error is found. Warnings do not fail.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { SITE } from './config.mjs';

const DOCS = path.join(SITE, 'content/docs');
const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const file = path.join(dir, name);
  if (statSync(file).isDirectory()) return name === 'api' ? [] : walk(file);
  return file.endsWith('.mdx') ? [file] : [];
});
const args = process.argv.slice(2).map((file) => path.resolve(file));
const rel = (file) => path.relative(path.join(DOCS), file).replaceAll('\\', '/');
const targets = new Set();
for (const file of args.length ? args : walk(path.join(DOCS, 'en')).concat(walk(path.join(DOCS, 'pl')))) {
  const r = rel(file);
  targets.add(r);
  const twin = r.startsWith('en/') ? 'pl/' + r.slice(3) : 'en/' + r.slice(3);
  if (existsSync(path.join(DOCS, twin))) targets.add(twin);
}

const errors = [], warnings = [];
const err = (file, line, msg) => errors.push(`${file}:${line}: ${msg}`);
const warn = (file, line, msg) => warnings.push(`${file}:${line}: ${msg}`);
const slug = (text) => text.toLowerCase().replace(/`/g, '').replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/ /g, '-'); // github-slugger: every space becomes a hyphen

function parse(r) {
  const text = readFileSync(path.join(DOCS, r), 'utf8');
  const lines = text.split('\n');
  const fm = {};
  let i = 0;
  if (lines[0].trim() === '---') {
    for (i = 1; i < lines.length && lines[i].trim() !== '---'; i++) {
      const m = lines[i].match(/^(\w+):\s*"?(.*?)"?\s*$/);
      if (m) fm[m[1]] = m[2];
    }
  }
  return { text, lines, fm, bodyStart: i + 1 };
}

for (const r of [...targets].sort()) {
  const locale = r.slice(0, 2);
  const { lines, fm, bodyStart } = parse(r);
  if (!fm.title) err(r, 1, 'missing frontmatter title');
  if (!fm.description) err(r, 1, 'missing frontmatter description (Kajtek picks pages by title and description)');
  else {
    if (locale === 'en' && /\b(się|jest|oraz|który|która|można|rekordu|użytkownik)\b/i.test(fm.description))
      err(r, 1, 'EN description looks Polish');
    if (locale === 'pl' && /\b(the|and|with|your|you can)\b/i.test(fm.description))
      err(r, 1, 'PL description looks English');
    if (fm.description.length < 60) warn(r, 1, 'description is very short; say what the page answers');
  }
  const headings = [];
  let fenced = false, hasRelated = false, images = 0;
  for (let n = bodyStart; n < lines.length; n++) {
    const line = lines[n];
    if (/^\s*(```|~~~)/.test(line)) { fenced = !fenced; continue; }
    if (fenced) continue;
    if (/^# /.test(line)) err(r, n + 1, 'body H1: the title is the H1, use ##');
    const h = line.match(/^(#{2,4}) (.*)$/);
    if (h) {
      headings.push({ level: h[1].length, text: h[2], line: n + 1 });
      if (/^(Related|Powiązane)\b/.test(h[2])) hasRelated = true;
      if (locale === 'pl' && !/\[#[a-z0-9-]+\]\s*$/.test(h[2])) (r.endsWith('index.mdx') ? warn : err)(r, n + 1, 'PL heading lacks the EN anchor [#english-slug]');
      if (locale === 'en' && /\[#/.test(h[2])) err(r, n + 1, 'EN heading carries an anchor');
    }
    const outsideCode = line.replace(/`[^`]*`/g, '').replace(/\{\/\*.*?\*\/\}/g, '');
    if (/(?<!\\)\{[^}]*\}/.test(outsideCode)) err(r, n + 1, 'unescaped { } outside code: MDX evaluates it and the page crashes (write \\{name\\})');
    if (/\{\/\*\s*SHOT:/.test(line)) err(r, n + 1, 'screenshot placeholder left in the page');
    for (const [, alt, src] of line.matchAll(/!\[([^\]]*)\]\(([^)\s]+)\)/g)) {
      images++;
      if (!alt.trim()) err(r, n + 1, 'image without alt text (Kajtek only gets the alt text)');
      if (src.startsWith('/docs/_assets/')) {
        if (!existsSync(path.join(SITE, 'public', src))) err(r, n + 1, `missing image ${src}`);
        if (!src.endsWith(`.${locale}.webp`) && src.includes('/_assets/opero/')) warn(r, n + 1, `image is not the ${locale} variant`);
      }
    }
    if (/\b(usually|probably|may differ|ask your administrator)\b/i.test(outsideCode) && locale === 'en')
      warn(r, n + 1, 'hedge: replace with the fact, or link the administrator page');
    if (/\b(zwykle|prawdopodobnie|zapytaj administratora)\b/i.test(outsideCode) && locale === 'pl')
      warn(r, n + 1, 'hedge: replace with the fact, or link the administrator page');
  }
  if (!hasRelated && !r.endsWith('/index.mdx') && r.includes('/opero/')) warn(r, 1, 'no Related section');
  const whereToFind = headings.some((h) => /^(Where to find it|Gdzie to znaleźć)/.test(h.text));
  if (r.includes('/opero/') && !whereToFind)
    warn(r, 1, 'no "Where to find it" section (fine only for concept pages)');
  if (whereToFind && images === 0) warn(r, 1, 'walks through a screen but has no screenshot');
  const body = lines.slice(bodyStart).join('\n');
  if (whereToFind && !/`\/(manage|dashboard|portal|account)\b[^`]*`/.test(body))
    warn(r, 1, 'no URL pattern of the screen (e.g. `/manage/<orgId>/rules`)');
  if (whereToFind && !/\*\*[^*]+\*\*\s*→\s*\*\*/.test(body))
    warn(r, 1, 'no menu path with bold labels (**Manage** → **Configuration** → …)');
  if (locale === 'pl') {
    const twin = 'en/' + r.slice(3);
    if (existsSync(path.join(DOCS, twin))) {
      const en = parse(twin);
      const enHeads = en.lines.filter((l) => /^#{2,4} /.test(l));
      if (enHeads.length !== headings.length) err(r, 1, `EN has ${enHeads.length} headings, PL ${headings.length}`);
      else enHeads.forEach((l, k) => {
        const anchor = headings[k].text.match(/\[#([a-z0-9-]+)\]\s*$/)?.[1];
        const expected = slug(l.replace(/^#+ /, ''));
        if (anchor && anchor !== expected) err(r, headings[k].line, `anchor #${anchor} does not match the EN heading slug #${expected}`);
      });
      const enImages = (en.text.match(/!\[/g) || []).length;
      if (enImages !== images) err(r, 1, `EN has ${enImages} images, PL ${images}`);
    } else err(r, 1, 'no EN twin');
  }
}

for (const w of warnings) console.log('warn  ' + w);
for (const e of errors) console.log('ERROR ' + e);
console.log(`[opero-docs] ${targets.size} pages, ${errors.length} errors, ${warnings.length} warnings`);
process.exit(errors.length ? 1 : 0);
