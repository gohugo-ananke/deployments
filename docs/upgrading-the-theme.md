# Upgrade the theme

This repository has the same version as the theme. An upgrade changes both.

## Procedure

1. Compare the versions with `npm run theme:check`.
2. Run `npm run theme:upgrade`. For one specific release, use `npm run theme:upgrade -- v2.28.0`.
3. Read the [release notes](https://github.com/gohugo-ananke/ananke/releases).
4. Run `npm test`. The test `every theme feature is in tests/features.yaml` lists the new features.
5. [Add an example](adding-content.md) and [a test](testing.md) for each new feature.
6. Run `npm test`, `npm run test:browser`, and `npm run check`.
7. Commit the upgrade as `feat(theme): upgrade Ananke to v2.28.0`, with the new version.
8. Push to `main`. The workflow tests and deploys the site.
9. Create the release with `npm run release`.

The script needs Go, and changes `go.mod`, `go.sum`, `hugo.toml`, `package.json`, and `package-lock.json`. It does not commit, push, or publish.

The Go proxy can need some minutes to find a new release. If `npm run theme:check` shows the old version, give the version in the command.

## Versions

| Change | Version |
| --- | --- |
| New release of the theme | The version of the theme, for example 2.28.0 |
| New examples, tests, or documentation | No change |

`npm run release` creates the tag and the GitHub release for the version in `package.json`, and does not increase it. Each version has one release. Changes between two theme releases go online with a push to `main`, and are in the notes of the next release.

`tests/site/version.test.ts` fails if the versions in `go.mod`, `package.json`, `package-lock.json`, and the footer are different.
