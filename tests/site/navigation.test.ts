import assert from "node:assert/strict";
import { test } from "node:test";
import { page, text } from "../support/pages.ts";

test("each page uses its own submenu mode", () => {
  for (const mode of ["split", "hover", "click", "toplevel"]) {
    const $ = page(`/navigation/${mode}/`);
    const menu = $(".ananke-nav-menu");
    assert.equal(menu.attr("data-submenu-mode"), mode);
    const submenus = mode === "toplevel" ? 0 : 3;
    assert.equal($(".ananke-submenu").length, submenus, mode);
  }
});

test("click mode starts each submenu with a link to the parent page", () => {
  const $ = page("/navigation/click/");
  const links = $(".ananke-submenu-overview a").toArray();
  assert.deepEqual(
    links.map((link) => $(link).attr("href")),
    ["/deployments/posts/", "/deployments/navigation/"],
  );
  const site = page("/posts/", "options")(".ananke-nav-menu");
  assert.equal(site.attr("data-submenu-mode"), "click");
});

test("the menu has a third level", () => {
  const $ = page("/");
  const names = $(".ananke-submenu-nested a")
    .toArray()
    .map((link) => text($(link).text()));
  assert.deepEqual(names, ["Image cards", "Plain cards"]);
});

test("the menus mark the current page", () => {
  const $ = page("/about/");
  assert.equal(text($(".ananke-nav [aria-current=page]").text()), "About");
  assert.equal(
    text($(".ananke-footer-menu [aria-current=page]").text()),
    "About",
  );
});

test("the footer menu has an entry without a link", () => {
  const $ = page("/");
  assert.equal($(".ananke-footer-menu li").length, 3);
  assert.equal(text($(".ananke-footer-menu span").text()), "More:");
});

test("the brand is the site title, or the logo", () => {
  assert.equal(text(page("/")(".ananke-nav-brand").text()), "Ananke test site");
  const logo = page("/", "options")(".ananke-nav-brand img");
  assert.equal(logo.attr("src"), "/deployments/images/cover.svg");
  assert.equal(logo.attr("alt"), "Ananke test site");
});
