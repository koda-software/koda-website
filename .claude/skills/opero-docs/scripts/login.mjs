// Usage: node login.mjs <url-path> [out.png] [--aria]
// Signs in to the LOCAL Opero front (see config.mjs), saves the session to ../.state/state.json, opens the
// path ($ORG and $C are replaced) and prints the final URL and the page text, or the ARIA tree with --aria.
import { existsSync } from 'node:fs';
import { FRONT, STATE, chromium, expand } from './config.mjs';
const target = expand(process.argv[2] || '/dashboard');
const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext(existsSync(STATE) ? { storageState: STATE } : {});
const page = await ctx.newPage();
await page.goto(FRONT + target, { waitUntil: 'domcontentloaded', timeout: 180000 });
if (page.url().includes('/login')) {
  const email = process.env.OPERO_DOCS_EMAIL, password = process.env.OPERO_DOCS_PASSWORD;
  if (!email || !password) throw new Error('Session expired: set OPERO_DOCS_EMAIL and OPERO_DOCS_PASSWORD (local test account)');
  await page.getByRole('textbox').first().fill(email);
  await page.keyboard.press('Enter');
  await page.locator('input[type=password]').waitFor({ timeout: 60000 });
  await page.locator('input[type=password]').fill(password);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(5000);
  const later = page.getByRole('button', { name: /Remind me|Przypomnij/ });
  if (await later.count()) { await later.first().click(); await page.waitForTimeout(3000); }
  if (page.url().includes('/login')) { console.log('Sign-in did not finish:', (await page.locator('body').innerText()).slice(0, 600)); process.exit(1); }
  await ctx.storageState({ path: STATE });
  await page.goto(FRONT + target, { waitUntil: 'domcontentloaded', timeout: 180000 });
}
await page.locator('main').first().waitFor({ timeout: 60000 }).catch(() => {});
await page.waitForTimeout(1500);
if (process.argv[3] && !process.argv[3].startsWith('--')) await page.screenshot({ path: process.argv[3], fullPage: true });
console.log(page.url());
console.log(process.argv.includes('--aria') ? await page.locator('body').ariaSnapshot() : (await page.locator('body').innerText()).slice(0, 12000));
await browser.close();
