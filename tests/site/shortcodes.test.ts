import assert from "node:assert/strict";
import { test } from "node:test";
import { page, text } from "../support/pages.ts";

test("callout: types, titles, and accessible names", () => {
  const $ = page("/shortcodes/callout/");
  const names = $(".ananke-callout")
    .toArray()
    .map((item) => $(item).attr("aria-label"));
  assert.deepEqual(names, [
    "Note",
    "Tip",
    "Important",
    "Warning",
    "Caution",
    "Danger",
    "Warning: Named title",
    "Tip: Positional title",
  ]);
  assert.equal($(".ananke-callout li").length, 2);
});

test("form-contact: each field has a label", () => {
  const $ = page("/shortcodes/contact-form/");
  assert.equal($("form").attr("action"), "#");
  for (const id of ["name", "email", "message"]) {
    assert.equal($(`form label[for=${id}]`).length, 1, id);
    assert.equal($(`form #${id}`).length, 1, id);
  }
});

test("edit-page: links to the source file", () => {
  const links = (build?: string) => {
    const $ = page("/shortcodes/edit-page/", build);
    return $('a[href*="/edit/"]')
      .toArray()
      .map((link) => [$(link).attr("href"), $(link).attr("target")]);
  };
  const edit = "https://github.com/gohugo-ananke/deployments/edit";
  const file = "content/shortcodes/edit-page.md";
  assert.deepEqual(links(), [
    [`${edit}/main/${file}`, "_blank"],
    [`${edit}/example/${file}`, "_blank"],
  ]);
  assert.deepEqual(links("options"), [
    [`${edit}/development/site/${file}`, undefined],
    [`${edit}/example/site/${file}`, undefined],
  ]);
});

test("since: version from the front matter, by position, and by name", () => {
  const links = (build?: string) => {
    const $ = page("/shortcodes/since/", build);
    return $('article a[href*="/releases/tag/"]')
      .toArray()
      .map((link) => [text($(link).text()), $(link).attr("target")]);
  };
  const versions = ["since 2.17.0", "since 2.21.0", "since 2.28.0"];
  assert.deepEqual(
    links(),
    versions.map((version) => [version, "_blank"]),
  );
  assert.deepEqual(
    links("options"),
    versions.map((version) => [version, undefined]),
  );
});

test("page-index: lists the pages of each section", () => {
  const $ = page("/shortcodes/page-index/");
  const headings = $("article h3")
    .toArray()
    .map((heading) => text($(heading).text()));
  for (const section of ["Posts", "Markdown", "Shortcodes", "Page headers"]) {
    assert.ok(headings.includes(section), section);
  }
  assert.ok($('article li a[href$="/posts/one-author/"]').length > 0);
});

test("figure and details of Hugo", () => {
  const $ = page("/shortcodes/hugo-shortcodes/");
  assert.equal($("figure img").length, 1);
  assert.match($("figcaption").text(), /A generated gradient/);
  assert.equal($("details summary").text().trim(), "Show more");
});
