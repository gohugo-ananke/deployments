/** Checks for every page of the site. */
import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import type { CheerioAPI } from "cheerio";
import { baseURL, output } from "../support/hugo.ts";
import { htmlFiles, page } from "../support/pages.ts";

const site = join(output, "site");
const pages = new Map<string, CheerioAPI>(
  htmlFiles().map((file) => [file, page(`/${file}`)]),
);

test("every page has a language, a title, a description, and landmarks", () => {
  for (const [file, $] of pages) {
    assert.ok($("html").attr("lang"), `${file}: lang`);
    assert.notEqual($("title").text().trim(), "", `${file}: title`);
    assert.equal($("meta[name=description]").length, 1, `${file}: description`);
    assert.equal($("link[rel=canonical]").length, 1, `${file}: canonical`);
    for (const landmark of ["header nav", "main", "footer"]) {
      assert.ok($(landmark).length > 0, `${file}: ${landmark}`);
    }
  }
});

test("every page loads only the stylesheets of the theme", () => {
  const allowed =
    /^\/deployments\/ananke\/(css\/main[\w.]*\.css|header-\w+\.css)$/;
  for (const [file, $] of pages) {
    const links = $("link[rel=stylesheet]")
      .toArray()
      .map((link) => $(link).attr("href") ?? "");
    assert.ok(links.length > 0, file);
    for (const href of links) assert.match(href, allowed, file);
    assert.equal($("style").length, 0, `${file}: style element`);
  }
});

test("all internal links and images have a target", () => {
  const broken = new Set<string>();
  for (const [file, $] of pages) {
    const from = new URL(file.replace(/index\.html$/, ""), baseURL);
    const values = $("a[href], link[href], img[src], script[src]")
      .toArray()
      .map((item) => $(item).attr("href") ?? $(item).attr("src") ?? "");
    for (const item of $('[style*="url("]').toArray()) {
      const style = $(item).attr("style") ?? "";
      values.push(
        ...[...style.matchAll(/url\('([^']+)'\)/g)].map((m) => m[1] ?? ""),
      );
    }
    for (const value of values) {
      const url = new URL(value, from);
      if (url.origin !== from.origin) continue;
      const path = decodeURIComponent(url.pathname);
      // A path outside the base path works only on the root of a domain.
      if (!`${url.origin}${path}`.startsWith(baseURL)) {
        broken.add(`${file}: ${value}`);
        continue;
      }
      let target = join(site, path.slice(new URL(baseURL).pathname.length));
      if (existsSync(target) && statSync(target).isDirectory()) {
        target = join(target, "index.html");
      }
      const id = decodeURIComponent(url.hash.slice(1));
      const targetPage = pages.get(target.slice(site.length + 1));
      if (
        !existsSync(target) ||
        (id &&
          targetPage &&
          !targetPage("[id]")
            .toArray()
            .some((item) => targetPage(item).attr("id") === id))
      ) {
        broken.add(`${file}: ${value}`);
      }
    }
  }
  assert.deepEqual([...broken], []);
});
