import { spawnSync } from "node:child_process";
import { join, resolve } from "node:path";

export const root = resolve(import.meta.dirname, "..", "..");
export const output = join(root, "tests", ".output");
export const themePath = "github.com/gohugo-ananke/ananke/v2";

/** The tests serve the site below a path, as GitHub Pages does. */
export const port = Number(process.env["TEST_PORT"] || 4173);
export const basePath = "/deployments/";
export const baseURL = `http://localhost:${port}${basePath}`;

/** Run a program in the repository, and stop with its output if it fails. */
export function run(command: string, args: string[]): string {
  const result = spawnSync(command, args, { cwd: root, encoding: "utf8" });
  if (result.error) {
    throw new Error(`Cannot start ${command}: ${result.error.message}`);
  }
  const text = `${result.stdout}\n${result.stderr}`;
  if (result.status !== 0) {
    const hint = /failed to find "go"|binary with name "go" not found/.test(
      text,
    )
      ? "\nHugo needs Go to download the theme. See https://go.dev/doc/install."
      : "";
    throw new Error(`${command} ${args.join(" ")} failed:\n${text}${hint}`);
  }
  return text;
}
