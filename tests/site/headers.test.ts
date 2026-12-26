import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import type { CheerioAPI } from "cheerio";
import { output } from "../support/hugo.ts";
import { page, text } from "../support/pages.ts";

const style = ($: CheerioAPI) => $("body > header").attr("style") ?? "";

test("a page without an image has no image in the header", () => {
  const $ = page("/headers/no-image/");
  assert.equal(style($), "");
  assert.equal($("main article h1").length, 1);
});

test("the header uses the image from each source", () => {
  const sources: [string, RegExp][] = [
    ["asset-image", /landscape_hu_\w+\.jpg/],
    ["static-image", /\/deployments\/images\/cover\.svg/],
    ["theme-image", /gohugo-default-sample-hero-image\.jpg/],
    ["bundle-cover", /bundle-cover\/cover_hu_\w+\.jpg/],
    ["images-list", /landscape_hu_\w+\.jpg/],
  ];
  for (const [name, pattern] of sources) {
    assert.match(style(page(`/headers/${name}/`)), pattern, name);
  }
});

test("the header image has one size for each width", () => {
  const widths = (name: string) => {
    const $ = page(`/headers/${name}/`);
    const href = $('link[href*="/ananke/header-"]').attr("href") ?? "";
    const file = href.replace("/deployments/", "/");
    const css = readFileSync(join(output, "site", file), "utf8");
    return [...css.matchAll(/min-width: (\d+)px/g)].map((m) => Number(m[1]));
  };
  assert.deepEqual(widths("asset-image"), [481, 961, 1441, 1921]);
  assert.deepEqual(widths("fewer-image-sizes"), [641]);
});

test("list pages and single pages show the image credit", () => {
  for (const path of ["/headers/", "/headers/image-credit/"]) {
    const link = page(path)(".ananke-image-credit a");
    assert.equal(link.text(), "Ananke contributors", path);
  }
});

test("each example has one main heading, in the correct place", () => {
  const place: [string, "header" | "main"][] = [
    ["asset-image", "main"],
    ["title-once", "header"],
    ["title-once-without-image", "main"],
    ["hidden-text", "main"],
    ["title-once-page-type", "header"],
    ["description-only", "main"],
  ];
  for (const [name, expected] of place) {
    const $ = page(`/headers/${name}/`);
    assert.equal($("h1").length, 1, name);
    assert.equal($(`${expected} h1`).length, 1, name);
  }
  assert.equal(page("/headers/asset-image/", "options")("header h1").length, 1);
});

test("a page can hide the text on the image", () => {
  const $ = page("/headers/hidden-text/");
  assert.doesNotMatch($("body > header").text(), /Image without text/);
  assert.match(style($), /landscape/);
});

test("a page can change the order of the header content", () => {
  const header = text(
    page("/headers/description-first/")("body > header").text(),
  );
  const description = header.indexOf("This description is above the title.");
  const title = header.indexOf("Description before the title");
  assert.ok(description >= 0 && title > description);
});

test("a page can change the groups of the navigation bar", () => {
  const $ = page("/headers/other-navigation-layout/");
  const groups = $(".ananke-nav-group").toArray();
  assert.equal(groups.length, 3);
  const contents = [".ananke-nav-menu", ".ananke-nav-brand", ".ananke-socials"];
  for (const [index, selector] of contents.entries()) {
    assert.equal($(groups[index]).find(selector).length, 1, selector);
  }
});
