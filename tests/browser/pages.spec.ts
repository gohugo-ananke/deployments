/** Open every page: no errors, no missing files, and no accessibility faults. */
import { AxeBuilder } from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { htmlFiles } from "../support/pages.ts";

/**
 * Accessibility faults that this site cannot correct. `target` is the start of
 * the selector. Remove an entry when the last test in this file says that the
 * fault is gone.
 */
const knownIssues = [
  {
    // Ananke has no LinkedIn icon. The text in its place is too light.
    rule: "color-contrast",
    target: ".linkedin",
    example: "posts/plain-post/",
  },
  {
    // Hugo makes the checkboxes of a task list without a label.
    rule: "label",
    target: "li:nth-child(",
    example: "markdown/lists-and-tables/",
  },
  {
    // The default code colours of Hugo have too little contrast for keywords.
    rule: "color-contrast",
    target: ".language-go > span",
    example: "markdown/code/",
  },
];

async function faults(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  return violations.flatMap(({ id, nodes }) =>
    nodes.map((node) => ({ rule: id, target: node.target.join(" ") })),
  );
}

for (const file of htmlFiles()) {
  const path = file.replace(/index\.html$/, "");
  test(`/${path}`, async ({ page }) => {
    const problems: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") problems.push(message.text());
    });
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("response", (response) => {
      if (response.status() >= 400) {
        problems.push(`${response.status()} ${response.url()}`);
      }
    });
    await page.goto(path);
    expect(problems).toEqual([]);

    const unknown = (await faults(page)).filter(
      ({ rule, target }) =>
        !knownIssues.some(
          (issue) => issue.rule === rule && target.startsWith(issue.target),
        ),
    );
    expect(unknown).toEqual([]);

    // The page must not scroll sideways on a small screen.
    await page.setViewportSize({ width: 375, height: 800 });
    const extra = await page.evaluate(
      "document.documentElement.scrollWidth - document.documentElement.clientWidth",
    );
    expect(extra).toBeLessThanOrEqual(0);
  });
}

for (const { rule, target, example } of knownIssues) {
  test(`known issue still exists: ${rule} ${target}`, async ({ page }) => {
    await page.goto(example);
    const found = (await faults(page)).filter(
      (fault) => fault.rule === rule && fault.target.startsWith(target),
    );
    expect(found).not.toEqual([]);
  });
}
