---
title: "Ananke Deployments Sample Site"
date: 2026-08-06T00:00:00Z
description: "A sample Hugo site demonstrating the gohugo-ananke theme, deployed identically across multiple hosting providers."
---

Welcome to **Ananke Deployments**, a small sample website built with [Hugo](https://gohugo.io/) and the [Ananke](https://github.com/gohugo-ananke/ananke) theme. This site doesn't do much on its own — its job is to be deployed, over and over, to a handful of different hosting providers so we can compare the setup, build steps, and quirks of each one side by side. The theme is installed as a [Hugo Module](https://gohugo.io/hugo-modules/), which keeps the deployment configuration for every provider identical: no vendored theme directory, no submodules, just a module import resolved at build time.

Below is a "kitchensink" of common Markdown constructs, rendered through Ananke's styling, so we can eyeball typography, spacing, and component rendering on every host at a glance.

## Headings

### A third-level heading

#### A fourth-level heading

## Text formatting

Here is a paragraph with *italic text*, **bold text**, ***bold italic text***, `inline code`, and a [link to the Hugo documentation](https://gohugo.io/documentation/). We can also strike through ~~text that's no longer true~~.

## Lists

An unordered list:

- First item
- Second item
  - Nested item A
  - Nested item B
- Third item

An ordered list:

1. Install Hugo
2. Add the theme as a module
3. Write content
4. Deploy to a hosting provider

A task list:

- [x] Scaffold the site
- [x] Add the Ananke theme module
- [ ] Deploy to production

## Blockquote

> Static sites are simple, fast, and secure — the fewer moving parts at request time, the fewer things that can go wrong.
>
> — Someone, probably

## Code blocks

Inline code looks like `hugo server -D`. A fenced code block with syntax highlighting:

```go
package main

import "fmt"

func main() {
	fmt.Println("Deployed with Ananke!")
}
```

And a shell snippet:

```sh
hugo mod get github.com/gohugo-ananke/ananke/v2
hugo mod tidy
hugo --minify
```

## Table

| Provider     | Build Command   | Output Directory |
|--------------|------------------|-------------------|
| Netlify      | `hugo --minify`  | `public`          |
| Vercel       | `hugo --minify`  | `public`          |
| Cloudflare Pages | `hugo --minify` | `public`        |
| GitHub Pages | `hugo --minify`  | `public`          |

## Image

![A placeholder image used to demonstrate Ananke's image rendering](https://placehold.co/800x400?text=Ananke+Theme "Placeholder image")

## Horizontal rule

---

## Footnotes

Hugo Modules pull the theme straight from its Git repository at build time.[^1] This means every deployment target resolves the exact same theme version, as long as `go.sum` is committed.

[^1]: See the [Hugo Modules documentation](https://gohugo.io/hugo-modules/) for details on how module resolution works.
