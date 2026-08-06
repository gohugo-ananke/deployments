# AGENTS.md

This file is the single source of truth for assistant instructions in this repository. All assistants must read it before making changes. Tool-specific instruction files, including `CLAUDE.md`, should stay minimal and contain only tool-specific changes or overrides to this file.

## Repository Status

This repository (`gohugo-ananke/deployments`) is currently an initial repository with no project code, build system, or architecture documented yet. When real content is added, update this file with the actual project layout, commands, deployment process, and maintenance workflow.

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
