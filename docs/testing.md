# Test the site

The tests build the site with the theme release in `go.mod`, and then examine the result.

## Commands

```bash
npm test                          # build, then check the HTML
npm run test:browser              # build, then check in Chromium
npx playwright install chromium   # necessary once, before the browser tests
```

To run one file after a build, use `node --test tests/site/home.test.ts` or `npx playwright test interaction`.

## Files

| File | Purpose |
| --- | --- |
| `tests/features.yaml` | Catalogue: each theme feature with its example page and its test |
| `tests/site/` | Checks of the HTML, one file for each subject |
| `tests/browser/pages.spec.ts` | Every page: errors, missing files, accessibility, and width on small screens |
| `tests/browser/interaction.spec.ts` | Menus, the copy button, header images, and pages without JavaScript |
| `tests/variants/` | Other values for options that can have only one value in a site |
| `tests/support/` | Build, server, and helpers |
| `tests/.output/` | Built sites. Git ignores this folder |

## The feature catalogue

`tests/site/features.test.ts` reads the options, shortcodes, render hooks, header components, and templates from the files of the installed theme. The test fails if:

* the theme has a feature that is not in the catalogue
* the catalogue has a feature that the theme removed
* an example page or a test file does not exist

Thus, an upgrade shows which examples you must add. The scan cannot see an option that the theme reads only through a variable, for example `ananke.shortcodes.since.target`. Add such options to the catalogue by hand; the release notes of the theme name them.

A feature with `excluded` has no example, because it needs individual styling or only changes build messages. Hooks are also not in this site, because they need own templates. The [tests of the theme](https://github.com/gohugo-ananke/ananke/tree/main/tests) include these features.

## Warnings and known issues

A warning or deprecation from Hugo stops the build of the tests. Do not hide it: correct the example, or report the fault.

`tests/browser/pages.spec.ts` has a short list of accessibility faults in the theme and in Hugo. A test for each entry fails when the fault is gone. Then remove the entry.
