import assert from "node:assert/strict";
import { test } from "node:test";
import { page, text } from "../support/pages.ts";

test("text elements are in the page", () => {
  const $ = page("/markdown/text/");
  const content = $("article .nested-links").first();
  for (const element of ["em", "strong", "del", "code", "hr", "h2", "h6"]) {
    assert.ok(content.find(element).length > 0, element);
  }
  assert.equal($(".footnotes li").length, 1);
});

test("lists and tables are in the page", () => {
  const $ = page("/markdown/lists-and-tables/");
  assert.ok($("article ul ul li").length === 2);
  assert.ok($("article ol ol li").length === 2);
  assert.equal($("article input[type=checkbox]").length, 2);
  assert.equal($("article dl dt").length, 2);
  assert.equal($("article table tbody tr").length, 3);
});

test("each code block has a copy button that needs JavaScript", () => {
  const $ = page("/markdown/code/");
  assert.equal($(".code-block").length, 4);
  assert.equal($(".code-block > button.code-copy[hidden]").length, 4);
});

test("the site can remove the copy buttons", () => {
  const $ = page("/markdown/code/", "options");
  assert.equal($(".code-copy").length, 0);
  assert.ok($("article pre").length >= 4);
});

test("alerts are callouts, and normal quotes stay quotes", () => {
  const $ = page("/markdown/quotes-and-alerts/");
  const titles = $(".ananke-callout-title")
    .toArray()
    .map((title) => text($(title).text()));
  assert.deepEqual(titles, [
    "Note",
    "Tip",
    "Important",
    "Warning",
    "Caution",
    "Danger",
    "Before you start",
    "Info",
  ]);
  assert.equal($("article blockquote").length, 1);
  assert.doesNotMatch($("article").text(), /\[!/);
});

test("images have alternative text", () => {
  const $ = page("/markdown/images/");
  const images = $("article .nested-links img");
  assert.equal(images.length, 2);
  for (const image of images.toArray()) assert.ok($(image).attr("alt"));
});
