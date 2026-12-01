import { strict as assert } from "node:assert";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";

import { developerSections, isGatedPath, sectionScope } from "./sections";

const contentRoot = path.join(process.cwd(), "content/developer");

test("the section list matches content/developer and each meta.json scope, in both languages", () => {
  for (const locale of ["en", "pl"]) {
    const folders = readdirSync(path.join(contentRoot, locale), { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort();

    assert.deepEqual(folders, Object.keys(developerSections).sort(), locale);

    for (const folder of folders) {
      const meta = JSON.parse(readFileSync(path.join(contentRoot, locale, folder, "meta.json"), "utf8"));
      assert.equal(meta.scope ?? null, sectionScope(folder), `${locale}/${folder}`);
    }
  }
});

test("only pages inside a scoped section are gated, never its landing page", () => {
  assert.equal(sectionScope("extensions"), "extensions");
  assert.equal(sectionScope("nope"), undefined);
  assert.equal(isGatedPath("extensions", []), false);
  assert.equal(isGatedPath("extensions", ["install"]), true);
  assert.equal(isGatedPath(undefined, []), false);
});
