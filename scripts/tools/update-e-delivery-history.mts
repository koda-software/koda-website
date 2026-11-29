/**
 * Rebuilds lib/tools/e-delivery-history.json: the counts behind the "e-Doręczenia w liczbach"
 * page, one point per published version of the gov.pl list.
 *
 * gov.pl only shows today's list, so earlier versions come from the Internet Archive's copies
 * of the same page (one per month at most), and the newest from gov.pl itself. Each copy goes
 * through the same parsing and validation as the daily sync. Run it now and then from a
 * machine that can reach www.gov.pl, and commit the result:
 *
 *   pnpm exec tsx scripts/tools/update-e-delivery-history.mts
 */
import { writeFileSync } from "node:fs";
import { todayInPoland } from "../../lib/tools/business-days";
import { GOV_REGISTER_PAGE } from "../../lib/tools/e-delivery";
import { extractRegisterData, validateRegister } from "../../lib/tools/e-delivery-register";
import { registerStats, type RegisterStats } from "../../lib/tools/e-delivery-stats";

const USER_AGENT = "KodaSoft e-delivery history";
const ARCHIVE_TARGET = GOV_REGISTER_PAGE.replace(/^https:\/\/www\./, "");

type Point = RegisterStats & { source: string };

async function readPage(url: string): Promise<string> {
  const response = await fetch(url, { headers: { accept: "text/html", "user-agent": USER_AGENT } });
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
  return response.text();
}

function statsFromPage(html: string): RegisterStats {
  const data = extractRegisterData(html);
  // The first lists were well under today's 40 000-row floor, and the 20.12.2024 one lost the
  // leading zeros of its REGONs. Neither matters for counting; the other format checks still apply.
  const result = validateRegister(data, null, todayInPoland(), null, { minRows: 10_000, checkRegons: false });
  if (!result.ok) throw new Error(result.error);
  return registerStats(result.rows, result.listDate, data.fileName);
}

const cdx = new URL("https://web.archive.org/cdx/search/cdx");
cdx.search = new URLSearchParams({ url: ARCHIVE_TARGET, output: "json", fl: "timestamp", filter: "statuscode:200", collapse: "timestamp:6" }).toString();
const captures = ((await (await fetch(cdx, { headers: { "user-agent": USER_AGENT } })).json()) as string[][]).slice(1).map(([timestamp]) => timestamp);

const points = new Map<string, Point>();

for (const timestamp of captures) {
  const source = `https://web.archive.org/web/${timestamp}/${GOV_REGISTER_PAGE}`;
  try {
    const stats = statsFromPage(await readPage(`https://web.archive.org/web/${timestamp}id_/${GOV_REGISTER_PAGE}`));
    if (!points.has(stats.listDate)) points.set(stats.listDate, { ...stats, source });
    console.log(`${timestamp}: list of ${stats.listDate}, ${stats.total} entries`);
  } catch (error) {
    // Some captures are cut short (the page is over 5 MB); the next month covers the gap.
    console.warn(`${timestamp}: skipped (${error instanceof Error ? error.message : error})`);
  }
}

const current = statsFromPage(await readPage(GOV_REGISTER_PAGE));
points.set(current.listDate, { ...current, source: GOV_REGISTER_PAGE });
console.log(`gov.pl today: list of ${current.listDate}, ${current.total} entries`);

const sorted = [...points.values()].sort((a, b) => a.listDate.localeCompare(b.listDate));
const file = new URL("../../lib/tools/e-delivery-history.json", import.meta.url);
writeFileSync(file, `${JSON.stringify({ updatedAt: todayInPoland(), points: sorted }, null, 2)}\n`);
console.log(`Wrote ${sorted.length} points.`);
