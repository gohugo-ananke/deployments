# Ananke test site

This website shows and tests every feature of the [Ananke](https://github.com/gohugo-ananke/ananke) theme for Hugo. It uses the latest release of the theme as a Hugo Module, and it has only Markdown and options of the theme: no own templates, styles, or scripts. Thus, a fault on this site is a fault in the theme, in Hugo, or in an example.

The site is at [gohugo-ananke.github.io/deployments](https://gohugo-ananke.github.io/deployments/). The version of this repository is always the version of the theme.

## Start

You need [Hugo](https://gohugo.io/installation/) 0.160.0 or later, [Go](https://go.dev/doc/install), and Node.js 24 or later.

```bash
npm ci
npm run dev
```

## Commands

| Command | Result |
| --- | --- |
| `npm run dev` | Shows the site at `http://localhost:1313/deployments/`, and reloads it after each change |
| `npm test` | Builds the site and checks its HTML |
| `npm run test:browser` | Builds the site and opens every page in Chromium |
| `npm run check` | Checks the format of the code, Markdown, and workflows |
| `npm run theme:check` | Compares the installed theme with the latest release |
| `npm run theme:upgrade` | Upgrades the theme and the version of this repository |

## Guides

* [Add content](docs/adding-content.md)
* [Test the site](docs/testing.md)
* [Upgrade the theme](docs/upgrading-the-theme.md)
* [Deploy to GitHub Pages](docs/deployment-github.md)
