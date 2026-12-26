import assert from "node:assert/strict";
import { test } from "node:test";
import type { CheerioAPI } from "cheerio";
import { page, text } from "../support/pages.ts";

const cards = ($: CheerioAPI) =>
  $("main article h1 a")
    .toArray()
    .map((link) => text($(link).text()));

test("the homepage shows the newest posts first", () => {
  assert.deepEqual(cards(page("/")), [
    "Post without an image",
    "Post with a header image",
    "Translated post",
    "Post with several tags and categories",
  ]);
});

test("the German homepage sorts the posts by title", () => {
  assert.deepEqual(cards(page("/de/")), [
    "Beitrag ohne Übersetzung",
    "Übersetzter Beitrag",
  ]);
});

test("four more posts and a link to all posts are below the cards", () => {
  const $ = page("/");
  assert.equal($("main section h2 a").length, 4);
  const all = $("a.ananke-all-posts");
  assert.equal(all.length, 1);
  assert.equal(text(all.text()), "All Posts");
  assert.equal(all.attr("href"), "/deployments/posts/");
});

test("the header shows the title and the description", () => {
  const $ = page("/");
  assert.equal(text($("header h1").text()), "Ananke test site");
  assert.match($("header h2").text(), /Every feature of the Ananke theme/);
});

test("the page links to the favicon", () => {
  assert.equal(
    page("/")('link[rel="shortcut icon"]').attr("href"),
    "/deployments/favicon.ico",
  );
});

test("the site can hide the recent posts", () => {
  assert.equal(page("/", "options")("main article h1 a").length, 0);
});

test("the site can align the introduction to the left", () => {
  assert.ok(page("/")("main > article").hasClass("tc-l"));
  assert.ok(page("/", "options")("main > article").hasClass("tl-l"));
});
