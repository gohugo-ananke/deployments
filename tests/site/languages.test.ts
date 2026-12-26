import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { page, text } from "../support/pages.ts";
import { themeDirectory } from "../support/theme.ts";

const languages = (path: string) => {
  const $ = page(path);
  return $(".ananke-nav a[hreflang]")
    .toArray()
    .map((link) => [$(link).attr("lang"), text($(link).text())]);
};

test("translated pages link to each other", () => {
  const de = ["de-DE", "Deutsch"];
  const en = ["en-GB", "English"];
  const ar = ["ar", "العربية"];
  assert.deepEqual(languages("/about/"), [de, ar]);
  assert.deepEqual(languages("/de/about/"), [en, ar]);
  assert.deepEqual(languages("/ar/posts/translated/"), [en, de]);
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

test("Arabic pages go from right to left", () => {
  assert.equal(page("/ar/")("html").attr("dir"), "rtl");
  assert.equal(page("/ar/")("html").attr("lang"), "ar");
  assert.equal(page("/")("html").attr("dir"), undefined);
});

test("Arabic uses the Arabic texts of the theme", () => {
  // Ananke v2.28.0 has no Arabic texts, so Hugo shows the English ones. Remove
  // the English value when go.mod has a release with i18n/ar.toml.
  const translated = existsSync(join(themeDirectory(), "i18n", "ar.toml"));
  const cards = text(page("/ar/posts/")("main").text());
  assert.match(cards, translated ? /قراءة المزيد/ : /read more/);
  assert.match(cards, /15 يوليو 2026/);
});
