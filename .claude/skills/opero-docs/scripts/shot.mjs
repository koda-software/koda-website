// Cropped docs screenshot of the local Opero app, headless, signed in with the session saved by login.mjs.
// Usage: node shot.mjs <spec.json>   (spec may be one object or an array)
// Spec: {
//   "out": "05-rekordy/side-panel",        -> public/docs/_assets/opero/05-rekordy/side-panel.<locale>.webp in koda-website
//   "locales": ["en","pl"],                 default both; UI language via the opero_locale cookie
//   "url": "/manage/$ORG/rules",            $ORG and $C (company slug) are replaced
//   "steps": [ {"click": "css or text=..."}, {"fill": ["sel","value"]}, {"press":"Enter"}, {"waitFor":"sel"}, {"sleep":500}, {"hover":"sel"},
//              {"type": ["sel","text"]}    click the element, then type with the keyboard (code editors such as CodeMirror)
//              {"scrollTo": "sel"}         scroll the element into view
//              {"goto": "/path"}           open another path ($ORG, $C replaced)
//              any step may add "optional": true (a failure is ignored) and "nth": n (use the n-th match, default first) ],
//   "clip": ["sel", ...]                    union of these elements' boxes (Playwright selectors, e.g. 'role=dialog', 'text=Rules', '[data-slot=tabs]'); omit = viewport
//   "xFrom": ["sel"]                         widen the clip horizontally to these elements (not vertically)
//   "pad": 16, "maxHeight": 900, "maxWidth": 1400, "viewport": [1440, 900], "highlight": ["sel"]  (red outline drawn around elements, for pointing at a button)
// }
// The Next.js dev badge is hidden automatically.
// Prints the written files. Converts PNG -> WebP with tools/get-low.
import { readFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { SITE, FRONT, STATE, chromium, expand } from './config.mjs';
if (!existsSync(STATE)) throw new Error('No session: run login.mjs once first');
const state = STATE;
let specs = JSON.parse(readFileSync(process.argv[2], 'utf8')); if (!Array.isArray(specs)) specs = [specs];
const browser = await chromium.launch({ headless: true });
for (const spec of specs) for (const locale of spec.locales ?? ['en', 'pl']) {
  const [w, h] = spec.viewport ?? [1440, 900];
  const ctx = await browser.newContext({ storageState: state, viewport: { width: w, height: h }, deviceScaleFactor: 2, locale: locale === 'pl' ? 'pl-PL' : 'en-US' });
  await ctx.addCookies([{ name: 'opero_locale', value: locale, url: FRONT }]);
  const page = await ctx.newPage();
  await page.goto(FRONT + expand(spec.url), { waitUntil: 'domcontentloaded', timeout: 300000 });
  if (page.url().includes('/login')) throw new Error('Not signed in: run login.mjs once to refresh state.json');
  await page.addStyleTag({ content: 'nextjs-portal{display:none!important}' }).catch(() => {});
  for (const s of spec.steps ?? []) {
    const loc = (sel) => (s.nth === undefined ? page.locator(sel).first() : page.locator(sel).nth(s.nth));
    try {
      if (s.click) await loc(s.click).click();
      else if (s.fill) await loc(s.fill[0]).fill(s.fill[1]);
      else if (s.type) { await loc(s.type[0]).click(); await page.keyboard.type(s.type[1]); }
      else if (s.press) await page.keyboard.press(s.press);
      else if (s.hover) await loc(s.hover).hover();
      else if (s.scrollTo) await loc(s.scrollTo).scrollIntoViewIfNeeded();
      else if (s.goto) await page.goto(FRONT + expand(s.goto), { waitUntil: 'domcontentloaded', timeout: 300000 });
      else if (s.waitFor) await loc(s.waitFor).waitFor({ state: 'visible', timeout: 180000 });
      else if (s.waitGone) await page.waitForFunction((sel) => !document.querySelector(sel), s.waitGone, { timeout: 180000 });
      else if (s.sleep) await page.waitForTimeout(s.sleep);
    } catch (e) {
      if (s.optional) continue;
      await page.screenshot({ path: path.join(SITE, '.claude/skills/opero-docs/.state/fail.png') });
      throw e;
    }
  }
  await page.locator('main').first().waitFor({ timeout: 60000 }).catch(() => {}); await page.waitForTimeout(2500);
  await page.addStyleTag({ content: 'nextjs-portal{display:none!important}' }).catch(() => {});
  for (const sel of spec.highlight ?? []) await page.locator(sel).first().evaluate((el) => { el.style.outline = '3px solid #e5484d'; el.style.outlineOffset = '3px'; el.style.borderRadius = '6px'; });
  let clip;
  if (spec.clip?.length) {
    const boxes = [];
    for (const sel of spec.clip) { const l = page.locator(sel).first(); await l.waitFor({ state: 'visible', timeout: 120000 }); const b = await l.boundingBox(); if (!b) throw new Error('No box for ' + sel); boxes.push(b); }
    const xb = [];
    for (const sel of spec.xFrom ?? []) { const l = page.locator(sel).first(); await l.waitFor({ state: 'visible', timeout: 120000 }); xb.push(await l.boundingBox()); }
    const pad = spec.pad ?? 16;
    const x = Math.max(0, Math.min(...[...boxes,...xb].map(b => b.x)) - pad), y = Math.max(0, Math.min(...boxes.map(b => b.y)) - pad);
    let x2 = Math.min(w, Math.max(...[...boxes,...xb].map(b => b.x + b.width)) + pad);
    if (spec.maxWidth) x2 = Math.min(x2, x + spec.maxWidth); let y2 = Math.max(...boxes.map(b => b.y + b.height)) + pad;
    if (spec.maxHeight) y2 = Math.min(y2, y + spec.maxHeight);
    clip = { x, y, width: x2 - x, height: y2 - y };
  }
  const outDir = path.join(SITE, 'public/docs/_assets/opero', path.dirname(spec.out)); mkdirSync(outDir, { recursive: true });
  const png = path.join(outDir, `${path.basename(spec.out)}.${locale}.png`);
  await page.screenshot({ path: png, clip, fullPage: !!clip });
  execFileSync(path.join(SITE, 'tools/get-low'), ['-to', 'webp', png], { stdio: 'ignore' });
  rmSync(png, { force: true });
  console.log(png.replace(/\.png$/, '.webp').replace(SITE + '/public', ''));
  await ctx.close();
}
await browser.close();
