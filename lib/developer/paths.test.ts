import { strict as assert } from "node:assert";
import { test } from "node:test";

import { parsePortalPath, safeNextPath } from "./paths";

test("next may be any page of the portal", () => {
  for (const next of [
    "/docs/pl/developer",
    "/docs/en/developer/",
    "/docs/pl/developer/extensions",
    "/docs/en/developer/extensions/reference/hooks",
    "/docs/en/developer/extensions/reference/hooks#problems",
  ]) {
    assert.equal(safeNextPath(next, "pl"), next);
  }
});

test("anything else falls back to the portal home", () => {
  for (const next of [
    null,
    "",
    "https://evil.test/docs/en/developer",
    "//evil.test/docs/en/developer",
    "/\\evil.test",
    "/docs/en",
    "/docs/en/opero",
    "/docs/de/developer",
    "/docs/en/developerx",
    "/docs/en/developer/../../admin",
    "/docs/en/developer/%2e%2e/x",
    "/docs/en/developer/extensions?x=1",
    "/docs/en/developer/access",
    "/docs/en/developer/access?ticket=x",
    "/docs/en/developer/Extensions",
    "/docs/en/developer/extensions\n/x",
    `/docs/en/developer/${"a".repeat(600)}`,
    "javascript:alert(1)",
  ]) {
    assert.equal(safeNextPath(next, "pl"), "/docs/pl/developer", String(next));
  }
  assert.equal(safeNextPath("/elsewhere", "en"), "/docs/en/developer");
});

test("parsePortalPath splits locale, section and the rest", () => {
  assert.deepEqual(parsePortalPath("/docs/pl/developer/extensions/reference/hooks"), {
    locale: "pl",
    section: "extensions",
    rest: ["reference", "hooks"],
  });
  assert.deepEqual(parsePortalPath("/docs/en/developer"), { locale: "en", section: undefined, rest: [] });
  assert.equal(parsePortalPath("/docs/de/developer/x"), null);
  assert.equal(parsePortalPath("/docs/en/opero"), null);
});
