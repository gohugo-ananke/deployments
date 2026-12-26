/**
 * Build the site, and one more site for each file in tests/variants/, into
 * tests/.output/. A variant changes options that can have only one value in a
 * site. Every Hugo warning or deprecation stops the build.
 */
import { readdirSync, rmSync } from "node:fs";
import { basename, join } from "node:path";
import { stripVTControlCharacters } from "node:util";
import { baseURL, output, root, run } from "./hugo.ts";

function build(name: string, environment: string, config: string): void {
  const text = run("hugo", [
    "build",
    "--config",
    config,
    "--environment",
    environment,
    "--baseURL",
    baseURL,
    "--destination",
    join(output, name),
    "--logLevel",
    "info",
    "--printPathWarnings",
  ]);
  const warnings = stripVTControlCharacters(text)
    .split("\n")
    .filter((line) => /^(WARN|ERROR|DEPRECATED|INFO\s+deprecated)/.test(line));
  if (warnings.length > 0) {
    throw new Error(
      `The build "${name}" has warnings:\n${warnings.join("\n")}`,
    );
  }
  console.log(`Built ${name}`);
}

rmSync(output, { recursive: true, force: true });
build("site", "github", "hugo.toml");
for (const file of readdirSync(join(root, "tests", "variants")).sort()) {
  const name = basename(file, ".toml");
  // Hugo uses some features, for example analytics, only in production.
  const environment = name === "production" ? "production" : "github";
  build(name, environment, `hugo.toml,tests/variants/${file}`);
}
