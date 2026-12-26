import assert from "node:assert/strict";
import { test } from "node:test";
import { page, text } from "../support/pages.ts";

const languages = (path: string) => {
  const $ = page(path);
  return $(".ananke-nav a[hreflang]")
    .toArray()
    .map((link) => [$(link).attr("lang"), text($(link).text())]);
};

test("translated pages link to each other", () => {
  const de = ["de-DE", "Deutsch"];
  const en = ["en-GB", "English"];
  const he = ["he-IL", "עברית"];
  assert.deepEqual(languages("/about/"), [de, he]);
  assert.deepEqual(languages("/de/about/"), [en, he]);
  assert.deepEqual(languages("/he/posts/translated/"), [en, de]);
});

test("a page without translations has no language links", () => {
  assert.deepEqual(languages("/de/posts/german-only/"), []);
  assert.deepEqual(languages("/posts/plain-post/"), []);
});

test("each language has its own interface text and menu", () => {
  assert.match(page("/de/posts/")("main").text(), /Ganzen Beitrag lesen/);
  const menu = page("/de/")(".ananke-nav-menu > li");
  assert.deepEqual(
    menu.toArray().map((item) => text(page("/de/")(item).text())),
    ["Beiträge", "Über uns"],
  );
});

test("German uses its own date format and reading speed", () => {
  const $ = page("/de/posts/translated/");
  const meta = text($(".ananke-post-meta").text());
  assert.match(meta, /^15\. Juli 2026/);
  assert.match(meta, /\d+ W(ö|o)rte?r?/);
  assert.equal(
    text(page("/posts/plain-post/", "options")("main time").text()),
    "2026-09-15",
  );
});

test("Hebrew pages go from right to left", () => {
  assert.equal(page("/he/")("html").attr("dir"), "rtl");
  assert.equal(page("/he/")("html").attr("lang"), "he-IL");
  assert.equal(page("/")("html").attr("dir"), undefined);
});
