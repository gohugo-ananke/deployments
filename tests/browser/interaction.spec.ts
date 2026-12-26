import { expect, test } from "@playwright/test";

test("the copy button copies only the code", async ({ context, page }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("markdown/code/");
  const block = page.locator(".code-block").nth(1);
  await block.hover();
  await block.getByRole("button").click();
  await expect(block.getByRole("button")).toHaveText("Copied");
  const copied = await page.evaluate("navigator.clipboard.readText()");
  expect(String(copied).trim()).toBe("Plain text keeps    its spaces.");
});

test("split: the arrow opens the submenu, and the entry is a link", async ({
  page,
}) => {
  await page.goto("navigation/split/");
  const menu = page.locator(".ananke-nav-menu");
  await expect(menu.getByRole("link", { name: "Tags" })).toBeHidden();
  await menu.getByRole("button", { name: "Posts submenu" }).click();
  await expect(menu.getByRole("link", { name: "Tags" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu.getByRole("link", { name: "Tags" })).toBeHidden();
  await menu.getByRole("link", { name: "Posts" }).click();
  await expect(page).toHaveURL(/\/posts\/$/);
});

test("hover: the mouse pointer opens the submenu", async ({ page }) => {
  await page.goto("navigation/hover/");
  const menu = page.locator(".ananke-nav-menu");
  await menu.getByRole("link", { name: "Posts" }).hover();
  await expect(menu.getByRole("link", { name: "Tags" })).toBeVisible();
});

test("click: the entry opens the submenu", async ({ page }) => {
  await page.goto("navigation/click/");
  const menu = page.locator(".ananke-nav-menu");
  await menu.getByRole("button", { name: "Posts" }).click();
  await expect(menu.getByRole("link", { name: "Tags" })).toBeVisible();
  await expect(page).toHaveURL(/\/navigation\/click\/$/);
});

test("top level only: the menu has no buttons", async ({ page }) => {
  await page.goto("navigation/toplevel/");
  await expect(page.locator(".ananke-nav-menu button")).toHaveCount(0);
});

test("small screens: the menu button shows all entries", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("");
  const link = page
    .locator(".ananke-nav-menu")
    .getByRole("link", { name: "Image cards" });
  await expect(link).toBeHidden();
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(link).toBeVisible();
});

test("the browser loads a header image that fits the screen", async ({
  page,
}) => {
  const image = () =>
    page.evaluate(
      'getComputedStyle(document.querySelector("body > header")).backgroundImage',
    );
  await page.goto("headers/asset-image/");
  const large = await image();
  await page.setViewportSize({ width: 375, height: 800 });
  expect(await image()).not.toBe(large);
});

test("details open and close", async ({ page }) => {
  await page.goto("shortcodes/hugo-shortcodes/");
  const content = page.getByText("This text is hidden until you open it.");
  await expect(content).toBeHidden();
  await page.getByText("Show more").click();
  await expect(content).toBeVisible();
});

test("without JavaScript, all menu entries are reachable", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("navigation/split/");
  const menu = page.locator(".ananke-nav-menu");
  await expect(menu.getByRole("link", { name: "Tags" })).toBeVisible();
  await expect(page.locator(".ananke-nav button:visible")).toHaveCount(0);
  await context.close();
});
