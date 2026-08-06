# AGENTS.md

This file is the single source of truth for assistant instructions in this repository. All assistants must read it before making changes. Tool-specific instruction files, including `CLAUDE.md`, should stay minimal and contain only tool-specific changes or overrides to this file.

## Repository Status

This repository (`gohugo-ananke/deployments`) is a sample Hugo site used to demonstrate deploying the [gohugo-ananke/ananke](https://github.com/gohugo-ananke/ananke) theme to various hosting providers.

## Project Layout

- `content/_index.md` — the site's single homepage (Markdown kitchensink of headings, lists, tables, code blocks, footnotes, etc.), used to eyeball the theme's rendering.
- `hugo.toml` — site configuration. The theme is installed as a Hugo Module (`github.com/gohugo-ananke/ananke/v2`), not vendored or a submodule.
- `go.mod` / `go.sum` — track the Hugo Module dependency (the theme).

## Build Commands

- `hugo mod tidy` — sync module requirements after changing `hugo.toml`'s `[module.imports]`.
- `hugo --minify` — build the site into `public/` (gitignored).
- `hugo server -D` — local dev server with drafts.

**Hugo version requirement:** the `gohugo-ananke/ananke` theme requires Hugo **v0.160.0 or newer**. The system-wide `hugo` on this machine (managed by `~/github.com/davidsneighbour/hugov`, symlinked at `/usr/local/bin/hugo`) may be pinned to an older version. If `hugo --minify` fails with a module-compatibility warning or the theme's templates error out, download a newer version with `hugov --download <version>` (from `~/github.com/davidsneighbour/hugov`) and invoke that binary directly from its `executables/` directory — linking it system-wide via `hugov --link`/`--update` requires interactive `sudo` and won't work in a non-interactive shell.

**Front matter dates must not be in the future** relative to the build machine's UTC clock, or Hugo silently drops the page's HTML output (RSS/other outputs may still render, making this easy to miss). This is a common trap when the assistant's stated "current date" differs from the actual system clock.

## Branching

- Work only on the `main` branch in this repository.
- Do not create feature branches unless the user explicitly overrides this rule.
- If the current branch is not `main`, stop and ask the user before making changes.

## Tasks, Issues, and Labels

- Create or use a GitHub issue for each meaningful change or task before committing.
- Reference the issue in each related commit message with `see #123` or `closes #123`, depending on whether the commit partially addresses or fully resolves the issue.
- Use the repository's existing labels when creating or updating issues.
- Do not create new repository labels unless the user explicitly asks for label provisioning.

## Commit and Push Workflow

- Commit after each completed change or task.
- Keep commits scoped to the task at hand.
- Push committed work when work stops, including before handing control back to the user at the end of a work session.
- If the worktree contains unrelated user changes, leave them unstaged and mention them in the handoff.

## Implementation Preferences

- Prefer TypeScript over ESM JavaScript for new implementation code.
- Use existing project conventions once the repository contains project code.
- Keep changes narrow and aligned with the requested task.

## Documentation

- Add or update documentation for every meaningful behavior, command, configuration, and workflow change.
- Keep documentation close to the source of truth for the thing it describes.
- When project commands or architecture are introduced, document them here.
