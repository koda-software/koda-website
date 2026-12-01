import { strict as assert } from "node:assert";
import { test } from "node:test";
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT, type JWK } from "jose";

import { ticketAudience, ticketType, validScopes, verifyTicket } from "./ticket";

const issuer = "https://hub.test";
const now = new Date("2026-12-01T12:00:00Z");
const iat = Math.floor(now.getTime() / 1000);

async function keyPair(kid: string) {
  const { privateKey, publicKey } = await generateKeyPair("EdDSA", { crv: "Ed25519" });
  const jwk: JWK = { ...(await exportJWK(publicKey)), kid, alg: "EdDSA" };
  return { privateKey, jwk };
}

const hub = keyPair("opero-developer-test");
const stranger = keyPair("opero-developer-test");
const licence = keyPair("opero-licence-test");

async function keySet() {
  // Like Hub's koda-developer-keys.json: a JWKS whose keys carry extra members.
  return createLocalJWKSet({ keys: [{ ...(await hub).jwk, product: "opero", status: "ACTIVE" } as JWK] });
}

type Overrides = {
  key?: CryptoKey;
  kid?: string;
  typ?: string;
  alg?: string;
  claims?: Record<string, unknown>;
  iss?: string;
  aud?: string;
  iat?: number;
  exp?: number;
};

async function ticket(overrides: Overrides = {}) {
  const claims = { sub: "inst_1", lic: "lic_1", cus: "cus_1", org: "org_1", scopes: ["extensions"], jti: "j1", ...overrides.claims };
  return new SignJWT(claims)
    .setProtectedHeader({ alg: overrides.alg ?? "EdDSA", kid: overrides.kid ?? "opero-developer-test", typ: overrides.typ ?? ticketType })
    .setIssuer(overrides.iss ?? issuer)
    .setAudience(overrides.aud ?? ticketAudience)
    .setIssuedAt(overrides.iat ?? iat)
    .setExpirationTime(overrides.exp ?? iat + 300)
    .sign(overrides.key ?? (await hub).privateKey);
}

const verify = async (value: string | null, currentDate = now) => verifyTicket(value, await keySet(), { issuer, currentDate });

test("accepts a ticket Hub signed with its developer key", async () => {
  assert.deepEqual(await verify(await ticket()), { cus: "cus_1", lic: "lic_1", scopes: ["extensions"] });
});

test("refuses a ticket signed by a key that is not in the developer key set", async () => {
  assert.equal(await verify(await ticket({ key: (await stranger).privateKey })), null);
  // A licence key with its own kid: not published in the developer key set, so never trusted.
  assert.equal(await verify(await ticket({ key: (await licence).privateKey, kid: "opero-licence-test" })), null);
});

test("refuses a tampered signature", async () => {
  const [header, payload, signature] = (await ticket()).split(".");
  const forged = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(payload, "base64url").toString()), scopes: ["everything"] })).toString("base64url");
  assert.equal(await verify(`${header}.${forged}.${signature}`), null);
  assert.equal(await verify(`${header}.${payload}.${signature.slice(0, -4)}AAAA`), null);
});

test("refuses the wrong typ, issuer or audience", async () => {
  assert.equal(await verify(await ticket({ typ: "JWT" })), null);
  assert.equal(await verify(await ticket({ iss: "https://evil.test" })), null);
  assert.equal(await verify(await ticket({ aud: "kodasoft.pl/docs" })), null);
});

test("refuses an expired ticket, with 60 seconds of leeway", async () => {
  const value = await ticket();
  assert.ok(await verify(value, new Date(now.getTime() + 359_000)));
  assert.equal(await verify(value, new Date(now.getTime() + 361_000)), null);
  // Issued in the future beyond the leeway, or valid for longer than Hub ever issues.
  assert.equal(await verify(await ticket({ iat: iat + 120, exp: iat + 420 })), null);
  assert.equal(await verify(await ticket({ iat: iat - 600, exp: iat + 3600 })), null);
});

test("refuses empty, missing or malformed scopes and identities", async () => {
  for (const scopes of [[], undefined, "extensions", ["Extensions"], ["a b"], [1]]) {
    assert.equal(await verify(await ticket({ claims: { scopes } })), null, JSON.stringify(scopes));
  }
  assert.equal(await verify(await ticket({ claims: { cus: "" } })), null);
  assert.equal(await verify(await ticket({ claims: { lic: undefined } })), null);
});

test("refuses no ticket, garbage and an unsigned token", async () => {
  assert.equal(await verify(null), null);
  assert.equal(await verify("not-a-jwt"), null);
  assert.equal(await verify("x".repeat(5000)), null);
  const unsigned = `${Buffer.from(JSON.stringify({ alg: "none", typ: ticketType })).toString("base64url")}.${Buffer.from(JSON.stringify({ iss: issuer, aud: ticketAudience, scopes: ["extensions"], cus: "c", lic: "l", sub: "s", iat, exp: iat + 300 })).toString("base64url")}.`;
  assert.equal(await verify(unsigned), null);
});

test("scope lists are de-duplicated and sorted", () => {
  assert.deepEqual(validScopes(["extensions", "api", "extensions"]), ["api", "extensions"]);
  assert.equal(validScopes(Array.from({ length: 11 }, (_, i) => `s${i}`)), null);
});
