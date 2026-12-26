---
name: create-tests
description: Create or change examples and tests for features of the Ananke theme in the deployments test site. Use when a theme feature needs an example page, when tests/site/features.test.ts reports a missing or removed feature, when a test fails after a theme upgrade, or when someone asks for test coverage in this repository.
---

# Create tests

Each theme feature has three parts in this repository: an example that a person can look at, an entry in the catalogue, and a test. Read `docs/adding-content.md` and `docs/testing.md` first; they contain the rules for content and the purpose of each file.

## Rules

* Test the published theme module in `go.mod`. Do not add a `replace` line, a `themes/` folder, or a local copy of the theme.
* Use only Markdown and options. Never add templates, translations, CSS, scripts, or options with CSS classes to make a test pass.
* Give an option a value that differs from its default. A test with the default value passes even if the option does nothing.
* Check what the reader gets: text, links, headings, attributes for assistive technology. Use `ananke-*` classes, elements, and roles as selectors. Do not check Tachyons classes, unless the class is the only effect of the option.
* Check both sides: the page with the option has the effect, and a page without the option does not.
* Do not use the network. Links to other websites are not checked.
* Do not weaken a rule, add an exclusion, or change an expected value only to make a test pass. First find out if the theme, Hugo, or the example is wrong.

## Procedure

1. Find how the feature works. Read the [configuration reference](https://gohugo-ananke.github.io/documentation/configuration/reference/) and the template in the installed module. `hugo config mounts` shows the folder of the module in `dir`.
2. Choose where the value goes:

   | The option has an effect in | Example | Catalogue |
   | --- | --- | --- |
   | Front matter | A page in `content/` | `example: /path/` |
   | One language | `languages.de.params` in `hugo.toml` | `example: /de/path/` |
   | Only the site | `tests/variants/options.toml` | `variant: options` |
   | Only production, or an external service | `tests/variants/production.toml` | `variant: production` |
   | Styling, own files, or build messages | None | `excluded: reason` |

   Add a new variant file only if the value conflicts with the existing variants.
3. Create the page with `hugo new content <section>/<name>.md`, and write its `**Expected result:**`.
4. Add the entry to the correct group in `tests/features.yaml`.
5. Add the test to the file in `tests/site/` for the subject. Use a test in `tests/browser/interaction.spec.ts` only if the result needs JavaScript, CSS, or a screen size.
6. Make sure that the test can fail: remove the option, run the test, and put the option back.
7. Run `npm test`, `npm run test:browser`, and `npm run check`.

## Example

```ts
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { page, text } from '../support/pages.ts';

test('footer text', () => {
  const footer = page('/page-options/footer-text/')('.ananke-footer-text');
  assert.equal(text(footer.text()), 'This text is only on this page.');
});
```

* `page(path)` loads a page of the published site. `page(path, 'options')` loads the page from a variant.
* `card($, title)` returns the card of a page on a list.
* `text(value)` removes repeated white space.

## Faults in the theme

If the theme does not do what its documentation says, tell the user which page shows the fault, the expected result, and the actual result. Propose an issue for `gohugo-ananke/ananke`, but do not create it without approval. For an accessibility fault, add an entry to `knownIssues` in `tests/browser/pages.spec.ts` with its cause.
