---
title: Code
description: Code blocks with a copy button.
weight: 30
---

**Expected result:** each block has a copy button. The button copies only the code, and then shows "Copied".

## With a language

```go
package main

import "fmt"

func main() {
    fmt.Println("Hello from Ananke")
}
```

## Without a language

```text
Plain text keeps    its spaces.
```

## With line numbers

```toml {lineNos=inline hl_lines=[2]}
[params.ananke]
copy_code = true
show_categories = true
```

## With a long line

The block scrolls, and the page does not become wider.

```bash
hugo build --gc --minify --environment github --baseURL "https://gohugo-ananke.github.io/deployments/" --cacheDir "/tmp/hugo-cache" --logLevel info
```
