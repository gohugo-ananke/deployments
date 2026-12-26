/**
 * Upgrade the theme, and give this repository the version of the theme.
 *
 *   npm run theme:check                compare the installed and latest versions
 *   npm run theme:upgrade              upgrade to the latest release
 *   npm run theme:upgrade -- v2.28.0   use this release
 *
 * The script changes go.mod, go.sum, hugo.toml, package.json, and
 * package-lock.json. It does not commit, tag, push, or deploy.
 */
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { root, run, themePath } from "../tests/support/hugo.ts";

const changedFiles = [
  "go.mod",
  "go.sum",
  "hugo.toml",
  "package.json",
  "package-lock.json",
];

function installed(): string {
  const module = readFileSync(join(root, "go.mod"), "utf8");
  const version = /ananke\/v2 (v\S+)/.exec(module)?.[1];
  if (!version) throw new Error(`go.mod does not require ${themePath}`);
  return version;
}

async function latest(): Promise<string> {
  const url = `https://proxy.golang.org/${themePath}/@latest`;
  const response = await fetch(url, { signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`${url} returned ${response.status}`);
  return ((await response.json()) as { Version: string }).Version;
}

function upgrade(target: string): void {
  const dirty = run("git", ["status", "--porcelain", "--", ...changedFiles]);
  if (dirty.trim() !== "") {
    throw new Error(`Commit or undo these changes first:\n${dirty}`);
  }
  if (spawnSync("go", ["version"]).status !== 0) {
    throw new Error(
      "Hugo needs Go to download the theme. See https://go.dev/doc/install.",
    );
  }

  run("hugo", ["mod", "get", `${themePath}@${target}`]);
  run("hugo", ["mod", "tidy"]);
  const version = installed();
  if (version !== target) {
    throw new Error(`go.mod has ${version}, but ${target} was requested`);
  }

  // The footer of the site shows the version, with a link to the release.
  const config = join(root, "hugo.toml");
  const text = readFileSync(config, "utf8");
  const footer =
    /\[Ananke v[^\]]+\]\((https:\/\/github\.com\/gohugo-ananke\/ananke\/releases\/tag\/)[^)]+\)/;
  if (!footer.test(text)) {
    throw new Error("hugo.toml has no theme version in the footer text");
  }
  writeFileSync(
    config,
    text.replace(footer, `[Ananke ${version}]($1${version})`),
  );

  run("npm", [
    "version",
    version.slice(1),
    "--no-git-tag-version",
    "--allow-same-version",
    "--ignore-scripts",
  ]);
}

const [argument] = process.argv.slice(2);
try {
  const before = installed();
  if (argument === "--check") {
    const newest = await latest();
    console.log(`Installed: ${before}\nLatest:    ${newest}`);
    if (before !== newest) console.log("Run: npm run theme:upgrade");
  } else {
    if (argument && !/^v2\.\d+\.\d+$/.test(argument)) {
      throw new Error(`"${argument}" is not a version such as v2.28.0`);
    }
    const target = argument ?? (await latest());
    upgrade(target);
    console.log(`Theme: ${before} → ${target}`);
    console.log(
      `Changes: https://github.com/gohugo-ananke/ananke/compare/${before}...${target}`,
    );
    console.log("Next: npm test");
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
