import { strict as assert } from "node:assert";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, test } from "node:test";
import { exportJWK, generateKeyPair, SignJWT } from "jose";
import { NextRequest } from "next/server";

import { readSession, signSession } from "./session";
import { ticketAudience, ticketType } from "./ticket";

// The access route end to end, against a local stand-in for Hub's key document.
const issuer = "https://hub.test";
const secretText = "a-test-session-secret-of-40-characters!!";
const secret = new TextEncoder().encode(secretText);
let server: Server;
let privateKey: CryptoKey;
let GET: (request: NextRequest, context: { params: Promise<{ locale: string }> }) => Promise<Response>;

before(async () => {
  const pair = await generateKeyPair("EdDSA", { crv: "Ed25519" });
  privateKey = pair.privateKey;
  const jwk = { ...(await exportJWK(pair.publicKey)), kid: "opero-developer-k1", product: "opero", status: "ACTIVE" };
  server = createServer((_req, res) => {
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify({ keys: [jwk] }));
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;

  process.env.HUB_JWKS_URL = `http://127.0.0.1:${port}/.well-known/koda-developer-keys.json`;
  process.env.HUB_ISSUER = issuer;
  process.env.DEVELOPER_SESSION_SECRET = secretText;
  ({ GET } = await import("../../app/(docs)/docs/[locale]/developer/access/route"));
});

after(() => server.close());

async function ticket(claims: Record<string, unknown> = {}) {
  return new SignJWT({ sub: "inst", lic: "lic_1", cus: "cus_1", org: "org", scopes: ["extensions"], jti: "j", ...claims })
    .setProtectedHeader({ alg: "EdDSA", kid: "opero-developer-k1", typ: ticketType })
    .setIssuer(issuer)
    .setAudience(ticketAudience)
    .setIssuedAt()
    .setExpirationTime("5m")
    .sign(privateKey);
}

async function call(query: Record<string, string>, cookie?: string, locale = "pl") {
  const url = new URL(`https://www.kodasoft.pl/docs/${locale}/developer/access`);
  for (const [key, value] of Object.entries(query)) url.searchParams.set(key, value);
  const request = new NextRequest(url, { headers: cookie ? { cookie: `opero_developer=${cookie}` } : {} });
  return GET(request, { params: Promise.resolve({ locale }) });
}

function setCookie(response: Response) {
  return response.headers.get("set-cookie") ?? "";
}

function cookieValue(response: Response) {
  return /opero_developer=([^;]+)/.exec(setCookie(response))?.[1];
}

test("a valid ticket opens a session and goes to next", async () => {
  const response = await call({ ticket: await ticket(), next: "/docs/pl/developer/extensions/install" });

  assert.equal(response.status, 303);
  assert.equal(response.headers.get("location"), "https://www.kodasoft.pl/docs/pl/developer/extensions/install");
  assert.match(setCookie(response), /Path=\/docs/);
  assert.match(setCookie(response), /HttpOnly/i);
  assert.match(setCookie(response), /Secure/i);
  assert.match(setCookie(response), /SameSite=lax/i);
  assert.match(setCookie(response), /Max-Age=604800/);
  assert.deepEqual((await readSession(cookieValue(response), secret))?.scopes, ["extensions"]);
});

test("next outside the portal goes to the portal home", async () => {
  const response = await call({ ticket: await ticket(), next: "https://evil.test/" }, undefined, "en");
  assert.equal(response.headers.get("location"), "https://www.kodasoft.pl/docs/en/developer");
});

test("the same customer's session gains scopes; another customer's is replaced", async () => {
  const mine = await signSession({ cus: "cus_1", lic: "lic_1", scopes: ["api"] }, secret);
  const merged = await readSession(cookieValue(await call({ ticket: await ticket() }, mine)), secret);
  assert.deepEqual(merged?.scopes, ["api", "extensions"]);

  const theirs = await signSession({ cus: "cus_9", lic: "lic_9", scopes: ["api"] }, secret);
  const replaced = await readSession(cookieValue(await call({ ticket: await ticket() }, theirs)), secret);
  assert.deepEqual([replaced?.cus, replaced?.scopes], ["cus_1", ["extensions"]]);
});

test("a bad ticket is a 303 to ?access=invalid without a cookie, never a 500", async () => {
  const queries: Record<string, string>[] = [{}, { ticket: "garbage" }, { ticket: await ticket({ scopes: [] }) }];
  for (const query of queries) {
    const response = await call(query);
    assert.equal(response.status, 303);
    assert.equal(response.headers.get("location"), "https://www.kodasoft.pl/docs/pl/developer?access=invalid");
    assert.equal(cookieValue(response), undefined);
  }
});
