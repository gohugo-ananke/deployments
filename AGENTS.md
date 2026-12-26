<!-- markdownlint-disable-next-line title-case-style -->
# AGENTS.md

This file is the single source of truth for assistant instructions in this repository. All assistants must read it before making changes. Tool-specific instruction files, including `CLAUDE.md`, should stay minimal and contain only tool-specific changes or overrides to this file.

## Repository status

This repository (`gohugo-ananke/deployments`) is a test website with an example of every feature of the [gohugo-ananke/ananke](https://github.com/gohugo-ananke/ananke) theme. It uses the latest theme release as a Hugo Module, and it also demonstrates how to deploy the theme to hosting providers.

## Rules for the site

* Use only Markdown and options of Hugo and the theme. Do not add `layouts/`, `i18n/`, CSS, JavaScript, HTML in Markdown, or options that contain CSS or CSS classes. `tests/site/rules.test.ts` enforces this.
* Each page shows one feature, and says what the reader should see (`**Expected result:**`).
* Each theme feature has an entry in `tests/features.yaml` with an example and a test, or with a reason to exclude it.
* The version in `package.json` is always the version of the theme in `go.mod`. Change both only with `npm run theme:upgrade`.

Read `docs/adding-content.md` before you change content, `docs/testing.md` before you change tests, and `docs/upgrading-the-theme.md` before you change a version.

## Skills

The skills are in `.agents/skills/`. `.claude/skills` is a link to this folder.

* `create-tests` — add or change examples and tests for theme features.
* `upgrade-theme` — upgrade to a new theme release.

## Project layout

* `content/` — the examples. English is the default language; `.de.md` and `.he.md` files are translations.
* `hugo.toml` — the site configuration, with the menus and languages. The theme is a Hugo Module (`github.com/gohugo-ananke/ananke/v2`), not vendored or a submodule.
* `config/github/hugo.toml` — the image cache for the GitHub Pages workflow.
* `archetypes/` — the front matter for `hugo new content`.
* `assets/`, `static/` — images and the favicon only.
* `scripts/upgrade-theme.ts` — the theme upgrade.
* `tests/` — see `docs/testing.md`.
* `go.mod` / `go.sum` — the version of the theme.

## Commands

* `npm run dev` — local server.
* `npm test` — build the site and its variants, and check the HTML.
* `npm run test:browser` — check every page in Chromium, and the interactive features.
* `npm run theme:check` / `npm run theme:upgrade` — compare or upgrade the theme version.
* `npm run release` — create the tag and the GitHub release for the current version. Only with approval of the user.

Hugo needs Go for each build, because the theme is a module.

**Hugo version requirement:** the `gohugo-ananke/ananke` theme requires Hugo **v0.160.0 or newer**. The system-wide `hugo` on this machine (managed by `~/github.com/davidsneighbour/hugov`, symlinked at `/usr/local/bin/hugo`) may be pinned to an older version. If `hugo --minify` fails with a module-compatibility warning or the theme's templates error out, download a newer version with `hugov --download <version>` (from `~/github.com/davidsneighbour/hugov`) and invoke that binary directly from its `executables/` directory — linking it system-wide via `hugov --link`/`--update` requires interactive `sudo` and won't work in a non-interactive shell.

**Front matter dates must not be in the future** relative to the build machine's UTC clock, or Hugo silently drops the page's HTML output (RSS/other outputs may still render, making this easy to miss). This is a common trap when the assistant's stated "current date" differs from the actual system clock.

## Quality checks

* `npm run check` — single entry point for all quality checks: `biome check .`, `tsc --noEmit` (`typecheck`), `lint:markdown`, and `lint:actions` (zizmor), in that order.
* `npm run lint:actions` — runs [zizmor](https://docs.zizmor.sh/) against `.github` to audit GitHub Actions workflows for security issues (excessive permissions, unpinned action refs, template injection, credential persistence, etc.). zizmor is not an npm package; install it locally via `brew install zizmor`, `pipx install zizmor`, or `cargo install zizmor` before running this script or the pre-commit hook.
* Git hooks are managed by `simple-git-hooks`; `npm install` runs the `prepare` script to install them. If a `postinstall`/`prepare` script gets skipped (e.g. by an `allowScripts`-style gate), run `npx simple-git-hooks` manually to (re)install the hooks.
* The `pre-commit` hook runs `npx lint-staged`, which applies the relevant checks only to staged files, per `lintstaged.config.ts`: `biome check --write` on all staged files, `tsc --noEmit` when a staged `.ts` file is present, `markdownlint-cli2` on staged Markdown, and `zizmor` on staged `.github` workflow files. Set `SKIP_SIMPLE_GIT_HOOKS=1` to bypass the hook when necessary.

## Branching

* Work only on the `main` branch in this repository.
* Do not create feature branches unless the user explicitly overrides this rule.
* If the current branch is not `main`, stop and ask the user before making changes.

## Tasks, issues, and labels

* Create or use a GitHub issue for each meaningful change or task before committing.
* Reference the issue in each related commit message with `see #123` or `closes #123`, depending on whether the commit partially addresses or fully resolves the issue.
* Use the repository's existing labels when creating or updating issues.
* Do not create new repository labels unless the user explicitly asks for label provisioning.

## Commit and push workflow

* Commit after each completed change or task.
* Keep commits scoped to the task at hand.
* Push committed work when work stops, including before handing control back to the user at the end of a work session.
* If the worktree contains unrelated user changes, leave them unstaged and mention them in the handoff.

## Implementation preferences

* Prefer TypeScript over ESM JavaScript for new implementation code.
* For tool configuration, prefer file formats in this order: TypeScript (`.ts`), JSON (`.json`), JavaScript (`.js`), ESM JavaScript (`.mjs`), CommonJS (`.cjs`). Only drop down the list when the tool doesn't support a higher-preference format.
* Use existing project conventions once the repository contains project code.
* Keep changes narrow and aligned with the requested task.

## Documentation

* Add or update documentation for every meaningful behavior, command, configuration, and workflow change.
* Keep documentation close to the source of truth for the thing it describes.
* When project commands or architecture are introduced, document them here.
* Document every deployment method under `docs/deployment-$SLUG.md`, where `$SLUG` identifies the hosting provider or method (e.g. `docs/deployment-github-pages.md`, `docs/deployment-netlify.md`).
* Update the relevant `docs/deployment-$SLUG.md` whenever that deployment method's setup, configuration, or workflow changes.
