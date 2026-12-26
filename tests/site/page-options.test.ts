import assert from "node:assert/strict";
import { test } from "node:test";
import { card, page, text } from "../support/pages.ts";

const url = (name: string) => `/page-options/${name}/`;
const list = page("/page-options/", "site");

test("dates on the page and on the card", () => {
  const cases: [string, string, boolean, boolean][] = [
    ["no-date", "No date", false, false],
    ["date-only-on-page", "Date only on the page", true, false],
    ["date-only-on-card", "Date only on the card", false, true],
    ["reading-time", "Reading time", true, true],
  ];
  const second = page("/page-options/page/2/");
  for (const [name, title, onPage, onCard] of cases) {
    const $ = page(url(name));
    assert.equal($(".ananke-post-meta time").length > 0, onPage, name);
    const cards = list("main").text().includes(title) ? list : second;
    assert.equal(card(cards, title).find("time").length > 0, onCard, name);
  }
});

test("modification date", () => {
  const meta = text(page(url("modification-date"))(".ananke-post-meta").text());
  assert.equal(meta, "May 1, 2026 Updated June 1, 2026");
});

test("reading time and number of words", () => {
  const meta = text(page(url("reading-time"))(".ananke-post-meta").text());
  assert.match(meta, /One minute read \d+ words/);
});

test("table of contents on posts and pages", () => {
  const links = (path: string) => {
    const $ = page(path);
    return $("#TableOfContents a")
      .toArray()
      .map((link) => text($(link).text()));
  };
  assert.deepEqual(links(url("table-of-contents")), [
    "First part",
    "Second part",
  ]);
  assert.equal(links("/about/").length, 3);
  assert.equal(links(url("no-date")).length, 0);
});

test("the page template has no date, author, or share links", () => {
  const $ = page("/about/");
  assert.equal($("main time, main .tracked, #sharing").length, 0);
  assert.equal(text($("main h1").text()), "About");
});

test("authors", () => {
  const author = (path: string) => text(page(path)("p.tracked").text());
  assert.equal(author("/posts/one-author/"), "By Ada Example");
  assert.equal(
    author("/posts/several-authors/"),
    "By Ada Example, Ben Example",
  );
  assert.equal(author("/posts/plain-post/"), "By Ananke contributors");
});

test("footer text", () => {
  const footer = page(url("footer-text"))(".ananke-footer-text");
  assert.equal(text(footer.text()), "This text is only on this page.");
  assert.equal(footer.find("strong").length, 1);
});

test("section link", () => {
  const target = (name: string) =>
    page(url(name))("main header aside a").attr("href");
  assert.match(target("section-link") ?? "", /\/page-options\/no-date\/$/);
  assert.match(target("no-date") ?? "", /\/page-options\/$/);
});

test("read more text", () => {
  const link = card(page("/page-options/page/2/"), "Other read more text");
  assert.match(link.text(), /Read about the link text/);
  const other = card(list, "No date");
  assert.match(other.text(), /read more/);
  assert.match(page("/posts/", "options")("main").text(), /Open the page/);
});

test("canonical address", () => {
  const canonical = page(url("canonical-address"))("link[rel=canonical]");
  assert.equal(canonical.attr("href"), "https://example.org/original/");
});
