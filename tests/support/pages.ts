import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { type CheerioAPI, load } from "cheerio";
import { output } from "./hugo.ts";

/** Load a built page, for example page('/posts/') or page('/', 'options'). */
export function page(path: string, build = "site"): CheerioAPI {
  const file = join(
    output,
    build,
    path,
    path.endsWith("/") ? "index.html" : "",
  );
  if (!existsSync(file)) {
    throw new Error(`${path} is not in the build "${build}"`);
  }
  return load(readFileSync(file, "utf8"));
}

/** The card on a list page that links to the page with this title. */
export function card($: CheerioAPI, title: string) {
  const link = $("main h1 a").filter((_, a) => $(a).text().trim() === title);
  if (link.length !== 1) {
    throw new Error(`Expected one card "${title}", found ${link.length}`);
  }
  return link.closest("h1").parent();
}

/** Text without repeated white space. */
export function text(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

/** All HTML files of a build, without the redirects that Hugo makes. */
export function htmlFiles(build = "site"): string[] {
  const root = join(output, build);
  return readdirSync(root, { encoding: "utf8", recursive: true })
    .filter((file) => file.endsWith(".html"))
    .filter(
      (file) =>
        !readFileSync(join(root, file), "utf8").includes(
          "http-equiv=refresh",
        ) &&
        !readFileSync(join(root, file), "utf8").includes(
          'http-equiv="refresh"',
        ),
    )
    .sort();
}
