import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { output } from "../support/hugo.ts";
import { htmlFiles, page } from "../support/pages.ts";

const robots = (path: string, build: string) =>
  page(path, build)("meta[name=robots]").attr("content");
const file = (build: string, name: string) =>
  readFileSync(join(output, build, name), "utf8");

test("search engines index only the public pages of a production build", () => {
  assert.equal(robots("/", "production"), "index, follow");
  assert.equal(
    robots("/page-options/private/", "production"),
    "noindex, nofollow",
  );
  assert.match(file("production", "robots.txt"), /Allow: \//);
});

test("search engines do not index the published test site", () => {
  for (const path of htmlFiles()) {
    assert.equal(robots(`/${path}`, "site"), "noindex, nofollow", path);
  }
  assert.ok(!existsSync(join(output, "site", "sitemap.xml")), "sitemap");
  assert.match(file("site", "robots.txt"), /Disallow: \//);
});

test("production stylesheets have a fingerprint and an integrity value", () => {
  const link = page("/", "production")("link[rel=stylesheet]").first();
  assert.match(link.attr("href") ?? "", /main\.\w{64}\.css$/);
  assert.match(link.attr("integrity") ?? "", /^sha256-/);
});

test("analytics are only in the production build", () => {
  assert.match(file("production", "index.html"), /G-EXAMPLE/);
  assert.doesNotMatch(file("site", "index.html"), /googletagmanager/);
});

test("comments of Disqus and Commento are on posts", () => {
  const post = "posts/plain-post/index.html";
  assert.match(file("production", post), /disqus_thread/);
  assert.match(file("production", post), /comments\.example\.org/);
  assert.doesNotMatch(file("site", post), /disqus_thread|commento/);
});
