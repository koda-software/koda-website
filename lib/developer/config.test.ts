import { strict as assert } from "node:assert";
import { test } from "node:test";

import { readDeveloperConfig } from "./config";

const valid = {
  HUB_JWKS_URL: "https://hub.test/.well-known/koda-developer-keys.json",
  HUB_ISSUER: "https://hub.test",
  DEVELOPER_SESSION_SECRET: "x".repeat(32),
};

test("reads a complete configuration", () => {
  const result = readDeveloperConfig(valid);
  assert.ok(result.ok);
  assert.equal(result.config.issuer, "https://hub.test");
});

test("fails closed, naming every problem", () => {
  const result = readDeveloperConfig({ HUB_JWKS_URL: "ftp://x", DEVELOPER_SESSION_SECRET: "short" });
  assert.equal(result.ok, false);
  assert.deepEqual(!result.ok && result.problems, [
    "HUB_JWKS_URL is not an http(s) URL",
    "HUB_ISSUER is not set",
    "DEVELOPER_SESSION_SECRET is shorter than 32 characters",
  ]);
  assert.equal(readDeveloperConfig({}).ok, false);
});
