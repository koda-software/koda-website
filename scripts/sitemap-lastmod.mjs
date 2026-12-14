// Writes lib/seo/sitemap-lastmod.json: the date each page's content file last changed,
// which app/sitemap.xml/route.ts prints as <lastmod>.
//
// The dates are committed rather than read from git at build time because Vercel builds
// from a shallow clone, where every file looks as if it changed in the latest commit.
// The pre-commit hook runs this, so the file follows the content without anyone thinking
// about it. A date is only moved when its file differs from HEAD; an unchanged file keeps
// the date it has, so a rebase or a fresh clone never rewrites the whole map.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const outputPath = path.join(root, "lib/seo/sitemap-lastmod.json");
const contentDirs = ["content/en", "content/pl"];

function git(...args) {
  return execFileSync("git", args, { cwd: root, encoding: "utf8" });
}

function lines(output) {
  return output.split("\n").map((line) => line.trim()).filter(Boolean);
}

const isPageContent = (file) => file.endsWith(".ts");

const today = new Date().toLocaleDateString("sv-SE");
const previous = existsSync(outputPath) ? JSON.parse(readFileSync(outputPath, "utf8")) : {};

const tracked = lines(git("ls-files", "--", ...contentDirs)).filter(isPageContent);
const untracked = lines(git("ls-files", "--others", "--exclude-standard", "--", ...contentDirs)).filter(isPageContent);
// Staged or not: either way the page is about to change.
const changed = new Set([...lines(git("diff", "--name-only", "HEAD", "--", ...contentDirs)), ...untracked]);

const dates = {};

for (const file of [...tracked, ...untracked].sort()) {
  if (!existsSync(path.join(root, file))) continue;

  if (changed.has(file)) {
    dates[file] = today;
  } else {
    dates[file] = previous[file] ?? (git("log", "-1", "--format=%cs", "--", file).trim() || today);
  }
}

const next = `${JSON.stringify(dates, null, 2)}\n`;

if (!existsSync(outputPath) || readFileSync(outputPath, "utf8") !== next) {
  writeFileSync(outputPath, next);
  console.log(`sitemap lastmod: wrote ${Object.keys(dates).length} dates to lib/seo/sitemap-lastmod.json`);
}
