# Add content

Each page shows one feature, and says what the reader should see. This guide explains how to add a page and its test.

## Rules

* Use only Markdown, front matter, shortcodes, and options of Hugo or the theme.
* Do not add `layouts/`, `i18n/`, CSS, JavaScript, or HTML in Markdown.
* Do not use options that contain CSS or CSS classes, for example `custom_css`, `body_classes`, or `background_color_class`.
* Write one line that starts with `**Expected result:**` on each page.
* Do not use real names, accounts, or services that collect data.

`tests/site/rules.test.ts` checks the rules for files, styling, and the expected result.

## Choose the place

| Folder | Content |
| --- | --- |
| `content/posts/` | Dated articles: summaries, authors, tags, and categories |
| `content/markdown/` | Elements that you write in Markdown |
| `content/shortcodes/` | One page for each shortcode |
| `content/headers/` | Header images and the layout of the header |
| `content/navigation/` | One page for each submenu mode |
| `content/page-options/` | Options that change one page |
| `content/lists/` | Options that change the cards on list pages |
| `content/post-type/` | The templates for the type `post` |

## Add a page

1. Create the file. The archetype adds the front matter and the line for the expected result.

   ```bash
   hugo new content page-options/my-option.md
   ```

2. Set the option in the front matter. Use the key without `params`:

   ```yaml
   ---
   title: My option
   description: What this example shows, in one sentence.
   weight: 130
   ananke:
     show_date: false
   ---
   ```

3. Write the expected result. Name what is visible, not the code.
4. Run `npm run dev` and look at the page.
5. Add the feature to `tests/features.yaml`, and add a test. See [Test the site](testing.md).

New sections also need an entry in the English menu in `hugo.toml`, and a link in `content/_index.md`.

## Add an option of the whole site

Some options have an effect only in `hugo.toml`, so the site can show only one value. Set a different value in `tests/variants/options.toml`. The tests build the site again with this file.

## Add an image

Images can be in three places. Do not start the path in front matter with a slash: it does not work when the site is below a path, such as `/deployments/`.

| Place | Path in front matter | Use |
| --- | --- | --- |
| `assets/images/` | `images/name.jpg` | Hugo makes smaller versions |
| `static/images/` | `images/name.svg` | Hugo does not change the file |
| The folder of the page | `name.jpg` | The page must be `index.md` in its own folder |

In Markdown, use an image from `assets/` (`/images/name.jpg`) or from the folder of the page (`name.jpg`). Use only images that you made or that have a free licence.

## Add a translation

Add the language to the file name: `about.md` becomes `about.de.md` or `about.he.md`. The languages are English, German, and Hebrew. Hebrew tests the layout from right to left.
