import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { load } from "cheerio";
import { output } from "../support/hugo.ts";
import { card, page, text } from "../support/pages.ts";

test("the list of posts has pages of six cards", () => {
  assert.equal(page("/posts/")("main h1 a").length, 6);
  assert.equal(page("/posts/")(".pagination").length, 1);
  assert.ok(page("/posts/page/2/")("main h1 a").length > 0);
});

test("summaries: automatic, with a divider, and from the front matter", () => {
  const $ = page("/posts/page/2/");
  assert.doesNotMatch(card($, "Automatic summary").text(), /after the limit/);
  assert.match(card($, "Manual summary").text(), /stops after this sentence/);
  assert.doesNotMatch(card($, "Manual summary").text(), /only on the page/);
  assert.match(
    card($, "Summary in front matter").text(),
    /comes from the front matter/,
  );
});

test("image cards show an image only if the page has one", () => {
  const $ = page("/lists/image-cards/");
  assert.equal($("main img").length, 1);
  assert.equal($("main img").attr("alt"), "image from Card with an image");
  assert.equal(page("/headers/")("main img").length, 0);
  assert.ok(page("/headers/", "options")("main img").length > 0);
});

test("plain cards do not show the title of the section", () => {
  const plain = page("/lists/plain-cards/");
  assert.doesNotMatch(plain("main").text(), /Plain cards(?!”)/);
  assert.match(text(page("/shortcodes/")("main").text()), /Shortcodes Callout/);
  const titles = plain("main h1 a").toArray();
  assert.deepEqual(
    titles.map((title) => text(plain(title).text())),
    ["First card", "Second card"],
  );
});

test("the type post uses its own cards", () => {
  const $ = page("/post-type/");
  const item = card($, "Page with the type post");
  assert.equal(item.find("time").length, 1);
  assert.equal(item.find("span.f6").length, 0);
  assert.equal($("main > article > aside").length, 1);
});

test("taxonomies: terms, pages of a term, and links on the page", () => {
  const terms = page("/tags/");
  assert.ok(terms("main h1 a").length >= 5);
  assert.match(terms("main").text(), /taxonomy term “Tags”/);
  const term = page("/tags/summaries/");
  assert.equal(term("main h1 a").length, 4);
  const post = page("/posts/several-terms/");
  assert.equal(post('main a[href*="/tags/"]').length, 3);
  assert.equal(post('main a[href*="/categories/"]').length, 2);
  assert.match(post("main aside").text(), /Related/);
  const hidden = page("/posts/several-terms/", "options");
  assert.equal(hidden('main a[href*="/categories/"]').length, 0);
});

test("the 404 page has the menu", () => {
  const $ = page("/404.html");
  assert.match($("main h1").text(), /not the page you were looking for/);
  assert.ok($(".ananke-nav-menu a").length > 0);
});

test("the RSS feed has all posts", () => {
  const xml = readFileSync(join(output, "site/posts/index.xml"), "utf8");
  const $ = load(xml, { xml: true });
  assert.equal($("item").length, 9);
  assert.equal(
    page("/posts/")('link[type="application/rss+xml"]').first().attr("href"),
    "/deployments/posts/index.xml",
  );
});
