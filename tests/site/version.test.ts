import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { root } from "../support/hugo.ts";
import { page } from "../support/pages.ts";

const read = (file: string) => readFileSync(join(root, file), "utf8");
const { version } = JSON.parse(read("package.json")) as { version: string };

test("the version of this site is the version of the theme", () => {
  const required = /ananke\/v2 v(\S+)/.exec(read("go.mod"))?.[1];
  assert.equal(version, required, "Run npm run theme:upgrade");
  const lock = JSON.parse(read("package-lock.json")) as { version: string };
  assert.equal(lock.version, version);
});

test("the footer shows the version of the theme", () => {
  const link = page("/")(".ananke-footer-text a");
  assert.equal(link.text(), `Ananke v${version}`);
  assert.ok(link.attr("href")?.endsWith(`/v${version}`));
});
