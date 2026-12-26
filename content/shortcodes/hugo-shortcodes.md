---
title: Shortcodes of Hugo
description: Shortcodes that Hugo supplies, in the styles of the theme.
weight: 60
---

**Expected result:** the image has a caption with a credit. The details open and close.

## Figure

{{< figure src="/images/landscape.jpg" alt="A colour gradient from blue to orange" caption="A generated gradient." attr="Ananke contributors" attrlink="https://github.com/gohugo-ananke/deployments" >}}

## Details

{{< details summary="Show more" >}}
This text is hidden until you open it.
{{< /details >}}
