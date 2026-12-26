---
title: Callout
description: Highlighted boxes for notes and warnings.
weight: 10
---

**Expected result:** six boxes with different icons and colours, then two boxes with their own titles.

{{< callout >}}
A callout without a type is a **note**.
{{< /callout >}}

{{< callout type="tip" >}}
This is a tip.
{{< /callout >}}

{{< callout type="important" >}}
This is important.
{{< /callout >}}

{{< callout type="warning" >}}
This is a warning.
{{< /callout >}}

{{< callout type="caution" >}}
This is a caution.
{{< /callout >}}

{{< callout type="danger" >}}
This is a danger.
{{< /callout >}}

{{< callout type="warning" title="Named title" >}}
The content can have a list:

* First item
* Second item
{{< /callout >}}

{{< callout "tip" "Positional title" >}}
This callout has no parameter names.
{{< /callout >}}
