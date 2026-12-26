import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { parse } from "yaml";
import { output, root } from "../support/hugo.ts";
import {
  type FeatureGroup,
  readTheme,
  themeDirectory,
} from "../support/theme.ts";

interface Entry {
  example?: string;
  variant?: string;
  test?: string;
  excluded?: string;
}

const { features, source } = readTheme(themeDirectory());
const catalogue = parse(
  readFileSync(join(root, "tests", "features.yaml"), "utf8"),
) as Record<FeatureGroup, Record<string, Entry>>;
const groups = Object.keys(features) as FeatureGroup[];

test("every theme feature is in tests/features.yaml", () => {
  const missing = groups.flatMap((group) =>
    features[group]
      .filter((name) => !catalogue[group][name])
      .map((name) => `${group}: ${name}`),
  );
  assert.deepEqual(missing, [], "Add an example and a test for each feature");
});

test("tests/features.yaml has no features that the theme removed", () => {
  const words = new Set(source.match(/[\w-]+/g));
  const stale = groups.flatMap((group) =>
    Object.keys(catalogue[group])
      .filter((name) =>
        // The theme reads some options in a way that the scan cannot see, so
        // for options only the last part of the name must be in its files.
        group === "params"
          ? !words.has(name.split(".").at(-1) as string)
          : !features[group].includes(name),
      )
      .map((name) => `${group}: ${name}`),
  );
  assert.deepEqual(stale, []);
});

test("every entry has an example and a test, or a reason", () => {
  const problems = groups.flatMap((group) =>
    Object.entries(catalogue[group]).flatMap(([name, entry]) => {
      if (entry.excluded) return [];
      const found: string[] = [];
      const { example, variant } = entry;
      if (example) {
        const file = join(output, "site", example);
        const target = example.endsWith("/") ? join(file, "index.html") : file;
        if (!existsSync(target)) found.push(`no page ${example}`);
      } else if (!variant || !existsSync(join(output, variant))) {
        found.push("no example page and no variant");
      }
      if (!entry.test || !existsSync(join(root, entry.test))) {
        found.push(`no test file ${entry.test}`);
      }
      return found.map((problem) => `${group}: ${name}: ${problem}`);
    }),
  );
  assert.deepEqual(problems, []);
});
