import { strict as assert } from "node:assert";
import { test } from "node:test";
import { SignJWT } from "jose";

import { hasScope, mergeSession, readSession, sessionTtlSeconds, signSession } from "./session";

const secret = new TextEncoder().encode("s".repeat(40));
const now = new Date("2026-12-01T12:00:00Z");

test("a session round-trips and lasts 7 days", async () => {
  const token = await signSession({ cus: "cus_1", lic: "lic_1", scopes: ["extensions"] }, secret, now);
  const session = await readSession(token, secret, now);

  assert.deepEqual(session && { ...session, exp: session.exp - Math.floor(now.getTime() / 1000) }, {
    cus: "cus_1",
    lic: "lic_1",
    scopes: ["extensions"],
    exp: sessionTtlSeconds,
  });
  assert.equal(await readSession(token, secret, new Date(now.getTime() + (sessionTtlSeconds + 1) * 1000)), null);
});

test("a session signed with another secret, or forged, is none", async () => {
  const token = await signSession({ cus: "c", lic: "l", scopes: ["extensions"] }, secret, now);
  assert.equal(await readSession(token, new TextEncoder().encode("t".repeat(40)), now), null);
  assert.equal(await readSession(undefined, secret, now), null);
  // A Hub-style token with the right secret but not a session (wrong typ).
  const other = await new SignJWT({ cus: "c", lic: "l", scopes: ["extensions"] })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(secret);
  assert.equal(await readSession(other, secret), null);
});

test("a ticket for the same customer adds its scopes", () => {
  const existing = { cus: "cus_1", lic: "lic_old", scopes: ["api"], exp: 1 };
  assert.deepEqual(mergeSession(existing, { cus: "cus_1", lic: "lic_new", scopes: ["extensions", "api"] }), {
    cus: "cus_1",
    lic: "lic_new",
    scopes: ["api", "extensions"],
  });
});

test("a ticket for another customer replaces the session", () => {
  const existing = { cus: "cus_1", lic: "lic_1", scopes: ["api", "extensions"], exp: 1 };
  assert.deepEqual(mergeSession(existing, { cus: "cus_2", lic: "lic_2", scopes: ["extensions"] }), {
    cus: "cus_2",
    lic: "lic_2",
    scopes: ["extensions"],
  });
  assert.deepEqual(mergeSession(null, { cus: "cus_2", lic: "lic_2", scopes: ["extensions"] }).scopes, ["extensions"]);
});

test("hasScope", () => {
  assert.equal(hasScope(null, "extensions"), false);
  assert.equal(hasScope({ cus: "c", lic: "l", scopes: ["api"], exp: 1 }, "extensions"), false);
  assert.equal(hasScope({ cus: "c", lic: "l", scopes: ["extensions"], exp: 1 }, "extensions"), true);
});
