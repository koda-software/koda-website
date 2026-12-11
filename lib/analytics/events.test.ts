import assert from "node:assert/strict";
import { test } from "node:test";
import { ctaTarget } from "./events";

const origin = "https://www.kodasoft.pl";

test("links to the demo and contact pages count in both languages", () => {
  assert.equal(ctaTarget("/pl/umow-demo", origin), "demo");
  assert.equal(ctaTarget("/en/book-demo", origin), "demo");
  assert.equal(ctaTarget("/pl/contact", origin), "contact");
  assert.equal(ctaTarget("https://www.kodasoft.pl/en/contact/", origin), "contact");
  assert.equal(ctaTarget("/pl/contact?topic=opero#form", origin), "contact");
});

test("email and phone links count", () => {
  assert.equal(ctaTarget("mailto:hello@example.com", origin), "email");
  assert.equal(ctaTarget("tel:+48123456789", origin), "phone");
});

test("other pages and other sites do not count", () => {
  assert.equal(ctaTarget("/pl/opero", origin), undefined);
  assert.equal(ctaTarget("/pl/contact-us", origin), undefined);
  assert.equal(ctaTarget("https://example.com/pl/contact", origin), undefined);
  assert.equal(ctaTarget("", origin), undefined);
});
