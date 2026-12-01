import { strict as assert } from "node:assert";
import { before, test } from "node:test";
import { NextRequest } from "next/server";

import { signSession } from "./session";

// The gate in front of gated pages: proxy.ts with a real session cookie.
const secretText = "a-test-session-secret-of-40-characters!!";
let proxy: (request: NextRequest) => Promise<Response>;

before(async () => {
  process.env.HUB_JWKS_URL = "https://hub.test/.well-known/koda-developer-keys.json";
  process.env.HUB_ISSUER = "https://hub.test";
  process.env.DEVELOPER_SESSION_SECRET = secretText;
  ({ proxy } = await import("../../proxy"));
});

async function call(path: string, scopes?: string[]) {
  const cookie = scopes
    ? `opero_developer=${await signSession({ cus: "c", lic: "l", scopes }, new TextEncoder().encode(secretText))}`
    : undefined;
  return proxy(new NextRequest(`https://www.kodasoft.pl${path}`, { headers: cookie ? { cookie } : {} }));
}

test("a gated page without the scope goes to the section landing", async () => {
  for (const scopes of [undefined, ["api"]]) {
    const response = await call("/docs/en/developer/extensions/install", scopes);
    assert.equal(response.status, 307);
    assert.equal(response.headers.get("location"), "https://www.kodasoft.pl/docs/en/developer/extensions?access=locked");
  }
});

test("a gated page with the scope passes, never cached or indexed", async () => {
  const response = await call("/docs/pl/developer/extensions/reference/hooks", ["extensions"]);
  assert.equal(response.headers.get("x-middleware-next"), "1");
  assert.equal(response.headers.get("cache-control"), "private, no-store");
  assert.equal(response.headers.get("x-robots-tag"), "noindex, nofollow");
});

test("the portal home, a section landing and the access route are public", async () => {
  for (const path of ["/docs/en/developer", "/docs/en/developer/extensions", "/docs/en/developer/access"]) {
    const response = await call(path);
    assert.equal(response.headers.get("x-middleware-next"), "1", path);
    assert.equal(response.headers.get("cache-control"), null, path);
  }
});
