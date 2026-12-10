---
title: AI-Ready
slug: ai
weight: 340
date: 2026-12-07T06:00:00+08:00
description: "Serve pages as Markdown and publish an llms.txt index for AI agents."
tags: ["guide", "hugo-core"]
---

{{< badge
  text="home.llms.txt"
  url="https://github.com/ZhenShuo2021/hugo-yore/blob/main/layouts/home.llms.txt"
  variant="muted"
  appearance="accent"
  pill=true
>}}
{{< badge
  text="all.markdown.md"
  url="https://github.com/ZhenShuo2021/hugo-yore/blob/main/layouts/all.markdown.md"
  variant="muted"
  appearance="accent"
  pill=true
>}}

Give AI agents a Markdown version of every page and an `llms.txt` index of your site. Both are opt-in output formats.

## Setup

Add `markdown` to every page kind, and add `llms` and `llms-full` to `home`.

```yaml {title="hugo.yaml"}
outputs:
  home:
    - HTML
    - RSS
    - markdown
    - llms
    - llms-full
  section:
    - HTML
    - RSS
    - markdown
  page:
    - HTML
    - markdown
```

<!-- rumdl-disable MD057 -->

## Output examples

- [`/docs/features/ai/index.md`](/docs/features/ai/index.md): The Markdown version of this page.
- [`/llms.txt`](/llms.txt): The index of all pages.
- [`/llms-full.txt`](/llms-full.txt): The full content of all pages in one file.

Set `description` in front matter to add a summary to each `llms.txt` entry.

<!-- rumdl-enable MD057 -->

## Entry links

Each `llms.txt` entry links to the first available target:

1. The `link` front matter, if set.
2. The page Markdown.
3. The page HTML.

To leave a page out of `llms.txt` and `llms-full.txt`, set `pageNoList: true`. To remove the Markdown version of a page, set `outputs: [HTML]`.

```yaml {title="content/docs/page.md"}
---
title: Page
outputs: [HTML]
---
```
