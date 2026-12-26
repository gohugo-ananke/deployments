/** The rules of this site: only Markdown and options, without own styling. */
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { parse as parseToml } from "smol-toml";
import { parse as parseYaml } from "yaml";
import { root } from "../support/hugo.ts";

const list = (folder: string) =>
  readdirSync(join(root, folder), { encoding: "utf8", recursive: true }).map(
    (file) => join(folder, file),
  );
const content = list("content").filter((file) => file.endsWith(".md"));

/** Options that contain CSS or CSS classes. */
const styling =
  /(^|\.)(custom_css|icon_path|body_classes|post_content_classes|text_color|header_text_color|\w+_class|navigation\.classes(\..+)?)$/;

function keys(value: unknown, prefix = ""): string[] {
  if (value === null || typeof value !== "object") return [];
  if (Array.isArray(value)) return value.flatMap((item) => keys(item, prefix));
  return Object.entries(value).flatMap(([key, item]) => [
    `${prefix}${key}`,
    ...keys(item, `${prefix}${key}.`),
  ]);
}

test("the site has no own templates, styles, scripts, or translations", () => {
  for (const folder of ["layouts", "i18n", "themes", "data", "_vendor"]) {
    assert.ok(!existsSync(join(root, folder)), `${folder}/ is not allowed`);
  }
  const code = [
    ...list("assets"),
    ...list("static"),
    ...list("content"),
  ].filter((file) => /\.(css|s[ac]ss|js|ts|html)$/.test(file));
  assert.deepEqual(code, []);
});

test("the configuration has no styling options", () => {
  const files = [
    "hugo.toml",
    ...list("config").filter((file) => file.endsWith(".toml")),
    ...list("tests/variants"),
  ];
  const found = files.flatMap((file) =>
    keys(parseToml(readFileSync(join(root, file), "utf8")))
      .filter((key) => styling.test(key))
      .map((key) => `${file}: ${key}`),
  );
  assert.deepEqual(found, []);
});

test("the content has no styling options, HTML, or CSS classes", () => {
  const found = content.flatMap((file) => {
    const [, matter = "", body = ""] =
      /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(
        readFileSync(join(root, file), "utf8"),
      ) ?? [];
    const problems = keys(parseYaml(matter)).filter((key) => styling.test(key));
    const prose = body
      .replace(/^```[\s\S]*?^```/gm, "")
      .replace(/`[^`\n]*`/g, "")
      .replace(/<!--more-->/g, "");
    if (/<\/?[a-z][\w-]*(\s[^>]*)?>/i.test(prose)) problems.push("HTML");
    if (/^\s*\{\s*[.#]/m.test(prose) || /\{\s*(\.|style=|class=)/.test(prose)) {
      problems.push("Markdown attributes");
    }
    return problems.map((problem) => `${file}: ${problem}`);
  });
  assert.deepEqual(found, []);
});

test("every example says what the reader should see", () => {
  const missing = content.filter((file) => {
    const source = readFileSync(join(root, file), "utf8");
    const body = source.replace(/^---\n[\s\S]*?\n---\n/, "").trim();
    // A list page without text shows only its cards.
    if (/_index(\.\w+)?\.md$/.test(file) && body === "") return false;
    return !/^\*\*(Expected result|Erwartetes Ergebnis|النتيجة المتوقعة):\*\*/m.test(
      body,
    );
  });
  assert.deepEqual(missing, []);
});
