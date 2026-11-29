---
title: "PDF Export"
slug: "pdf-export"
description: "Build a single PDF of the documentation with a table of contents, bookmarks, and working internal links."
weight: 290
date: 2026-11-27T05:00:00+08:00
tags: ["guide", "pdf"]
---

{{< badge
  text="hugo-yore-pdf"
  url="https://github.com/ZhenShuo2021/hugo-yore/tree/main/scripts/pdf"
  variant="muted"
  appearance="accent"
  pill=true
>}}

Merge every page of your documentation into one PDF with `hugo-yore-pdf`. The PDF includes a table of contents, bookmarks, page numbers, and internal links that work within the file.

Example:

{{< pdf src="/docs.pdf" title="Yore documentation PDF example" page="1" height="600px" >}}

## Step 1: Install the package

Install [Node.js](https://nodejs.org/en/download) 18.14 or later. Then install the tarball from the [GitHub Release](https://github.com/ZhenShuo2021/hugo-yore/releases) as a development dependency:

```bash
npm install -D https://github.com/ZhenShuo2021/hugo-yore/releases/download/v0.15.3/hugo-yore-pdf-0.15.3.tgz
```

Use the same version as your theme. To upgrade, replace the version in the URL, for example `vX.Y.Z` and `hugo-yore-pdf-X.Y.Z.tgz`.

## Step 2: Prepare Playwright

Download the Chromium browser that [Playwright](https://playwright.dev/) uses to render pages:

```bash
npx playwright install chromium
```

On Linux machines and CI runners, also install the system libraries Chromium needs:

```bash
npx playwright install --with-deps chromium
```

> [!NOTE]
> If Chromium fails with `error while loading shared libraries` and you can't install system packages, download the missing libraries into a private folder with `apt-get download`. Then point `LD_LIBRARY_PATH` at that folder. The theme repository's [`scripts/chromium-libs.sh`](https://github.com/ZhenShuo2021/hugo-yore/blob/main/scripts/chromium-libs.sh) does this, so you can copy it as a starting point.

## Step 3: Build the PDF

Build the site first, then run the command against the output directory:

```bash
hugo --gc --minify
npx hugo-yore-pdf --site public/ --start /docs/ --out docs.pdf --base https://example.com/
```

| Argument | Required | Description |
| --- | --- | --- |
| `--site` | Yes | Directory of the built site, usually `public/`. |
| `--start` | Yes | Path of the first documentation page, such as `/docs/`. The PDF includes only pages under this path. |
| `--out` | Yes | Output path of the PDF file. |
| `--base` | No | URL of your live site. Links to pages missing from the PDF point to this address. |

For `--start`, `docs`, `/docs`, and `/docs/` are equivalent.

Add scripts to `package.json` to save typing:

```json {title="package.json"}
{
  "scripts": {
    "build": "hugo --gc --minify",
    "pdf": "hugo-yore-pdf --site public/ --start /docs/ --out docs.pdf --base https://example.com/"
  }
}
```
