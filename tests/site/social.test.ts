import assert from "node:assert/strict";
import { test } from "node:test";
import { page, text } from "../support/pages.ts";
import { readTheme, themeDirectory } from "../support/theme.ts";

const post = "/posts/plain-post/";

test("the header and the footer have the follow links", () => {
  const $ = page("/");
  for (const place of [".ananke-nav", "footer"]) {
    const github = $(`${place} a.github`);
    assert.equal(github.attr("href"), "https://github.com/gohugo-ananke/");
    assert.match(github.attr("rel") ?? "", /\bme\b/);
    const rss = $(`${place} a.rss`);
    assert.match(rss.attr("aria-label") ?? "", /the RSS feed/);
    assert.equal(github.find("svg").length, 1);
  }
});

test("posts have share links, and pages can hide them", () => {
  const links = page(post)("#sharing a");
  assert.equal(links.length, 4);
  assert.match(links.eq(0).attr("href") ?? "", /^mailto:\?.*subject=Post/);
  assert.equal(links.eq(0).attr("title"), "Share on Email");
  assert.equal(page("/page-options/no-share-links/")("#sharing").length, 0);
  assert.equal(page(post, "sharing-off")("#sharing").length, 0);
});

test("share links can show text in place of icons", () => {
  const $ = page(post, "options");
  assert.equal($("#sharing svg").length, 0);
  assert.equal(text($("#sharing a").first().text()), "Share on Email");
});

test('the text "Share on" is optional', () => {
  const link = page(post, "networks")("#sharing a.email");
  assert.equal(link.attr("title"), "Email");
});

test("every network of the theme has a link", () => {
  const { networks } = readTheme(themeDirectory());
  const $ = page(post, "networks");
  for (const network of networks) {
    const link = $(`footer .ananke-socials a.${network}`);
    assert.equal(
      link.length,
      1,
      `Add ${network} to tests/variants/networks.toml`,
    );
    assert.ok(link.attr("href")?.startsWith("http"), network);
    // The theme has no LinkedIn icon, so that link shows its name.
    const hasIcon = link.find("svg").length === 1;
    assert.ok(hasIcon || text(link.text()) !== "", network);
  }
  assert.equal($("#sharing a").length, 13);
});
