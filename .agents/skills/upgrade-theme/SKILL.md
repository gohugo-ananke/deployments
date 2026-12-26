---
name: upgrade-theme
description: Upgrade the Ananke theme module in the deployments test site to the latest or a given release, add examples for new features, and keep the repository version equal to the theme version. Use when a new Ananke version is released, when someone asks to update or upgrade the theme, or when the version test fails.
---

# Upgrade the theme

`docs/upgrading-the-theme.md` has the procedure and the rules for versions. Read it first. This skill adds what to decide at each step.

## 1. Prepare

* Work on `main` with a clean working tree. Run `git pull --ff-only`.
* Run `npm ci`, `npm test`, and `npm run test:browser` with the old version. If a test fails now, tell the user: the upgrade is not the cause.
* Run `npm run theme:check`. If the versions are equal, stop and say so.
* If Go is missing, ask the user to install it. Do not install system software without approval.

## 2. Upgrade

* Run `npm run theme:upgrade`, or `npm run theme:upgrade -- vX.Y.Z` for one release.
* Do not change the version by hand in only one file.
* Read the release notes of every version between the old and the new one: `gh release view vX.Y.Z --repo gohugo-ananke/ananke`. Note new features, changed defaults, corrections, and the minimum Hugo version.
* If the minimum Hugo version increased, compare it with `hugo version` and with `HUGO_VERSION` in `.github/workflows/deploy.yaml`.

## 3. Examine the results

Run `npm test`, and then `npm run test:browser`.

| Result | Action |
| --- | --- |
| A feature is missing in the catalogue | Use the `create-tests` skill to add an example and a test |
| The catalogue has a removed feature | Remove the entry, its example, and its test |
| Hugo prints a deprecation | Change the site to the new option |
| A known issue is gone | Remove it from `knownIssues` |
| An expected value is different | Look in the release notes. If the change is intended, change the test and the text on the page. If not, report a fault in the theme |

Also add examples for new features in the release notes that the scan did not find, for example new values of an existing option.

## 4. Finish

* Run `npm run check`.
* Look at the pages of the changed features with `npm run dev`.
* Commit as described in `AGENTS.md`, with the message `feat(theme): upgrade Ananke to vX.Y.Z`.
* A push to `main` deploys the public site, and `npm run release` creates a public tag and release. Ask for approval before the release.
* Report the old and new versions, the new examples, the faults that you found, and the test results.
