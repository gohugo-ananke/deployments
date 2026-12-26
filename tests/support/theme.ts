/**
 * Read the features of the installed theme from its files, so that a new theme
 * version shows which features have no example yet.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { parse } from "smol-toml";
import { run, themePath } from "./hugo.ts";

export type FeatureGroup =
  | "params"
  | "shortcodes"
  | "render_hooks"
  | "header_components"
  | "templates";

/** The folder of the theme module in the cache of Hugo. */
export function themeDirectory(): string {
  const mounts = run("hugo", ["config", "mounts"]);
  // The output is a series of JSON objects, one for each module.
  for (const block of mounts.split(/^(?=\{)/m)) {
    if (!block.includes(`"path": "${themePath}"`)) continue;
    const directory = /"dir": "([^"]+)"/.exec(block)?.[1];
    if (directory && existsSync(directory)) return directory;
  }
  throw new Error(`Cannot find the module ${themePath}`);
}

function files(directory: string): string[] {
  return readdirSync(directory, { encoding: "utf8", recursive: true })
    .filter((file) => /\.(html|txt)$/.test(file))
    .map((file) => file.replaceAll("\\", "/"));
}

/** Keys with a value. The definitions of social networks are one feature. */
function defaults(table: object, prefix: string): string[] {
  return Object.entries(table).flatMap(([key, value]) => {
    const name = `${prefix}${key}`;
    if (name === "ananke.social.networks") return [name];
    return value !== null && typeof value === "object" && !Array.isArray(value)
      ? defaults(value, `${name}.`)
      : [name];
  });
}

export function readTheme(directory: string) {
  const layouts = join(directory, "layouts");
  const config = readFileSync(
    join(directory, "config", "_default", "params.toml"),
    "utf8",
  );
  const names = files(layouts);
  const code = names
    .map((file) => readFileSync(join(layouts, file), "utf8"))
    .join("\n")
    .replace(/\{\{-?\s*\/\*[\s\S]*?\*\/\s*-?\}\}/g, "");

  const params = new Set(defaults(parse(config), ""));
  // .Params.name, site.Params.name, and .Param "name"
  for (const match of code.matchAll(
    /\.Params\.([a-zA-Z_][\w.]*)|\.Param "([\w.]+)"/g,
  )) {
    params.add((match[1] ?? match[2]) as string);
  }
  // Names that the theme gives to its helper partials.
  for (const match of code.matchAll(/"key" "(show_\w+)"/g)) {
    params.add(`ananke.pages.${match[1]}`);
  }
  // Remove tables: "ananke.social" is not an option, but its keys are.
  for (const name of params) {
    const isTable = [...params].some((other) => other.startsWith(`${name}.`));
    const isWholeTable = /^ananke(\.(hooks|home|pages|social))?$/.test(name);
    if (isTable || isWholeTable) params.delete(name);
  }

  const inside = (folder: string) =>
    names
      .filter((file) => file.startsWith(folder))
      .map((file) => basename(file, ".html"))
      .sort();
  const features: Record<FeatureGroup, string[]> = {
    params: [...params].sort(),
    shortcodes: inside("_shortcodes/"),
    render_hooks: inside("_markup/"),
    header_components: inside("_partials/hooks/header/"),
    templates: names.filter((file) => !file.startsWith("_")).sort(),
  };
  const networks = Object.keys(
    (parse(config) as { ananke: { social: { networks: object } } }).ananke
      .social.networks,
  );
  return { features, networks, source: `${config}\n${code}` };
}
