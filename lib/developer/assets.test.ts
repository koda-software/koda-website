import { strict as assert } from "node:assert";
import path from "node:path";
import { test } from "node:test";

import { assetContentType, assetFilePath } from "./assets";

const root = path.resolve("/srv/assets/developer");

test("resolves a screenshot inside its section", () => {
  assert.equal(assetFilePath(root, "extensions", ["install", "review-dialog.webp"]), path.join(root, "extensions/install/review-dialog.webp"));
  assert.equal(assetContentType("a/b.webp"), "image/webp");
});

test("refuses traversal, odd names and non-images", () => {
  for (const segments of [["..", "secret.webp"], ["..%2fsecret.webp"], ["a\\b.webp"], [".hidden.webp"], ["x.mdx"], ["x"], []]) {
    assert.equal(assetFilePath(root, "extensions", segments), null, JSON.stringify(segments));
  }
  assert.equal(assetFilePath(root, "..", ["x.webp"]), null);
});
