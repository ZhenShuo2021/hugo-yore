---
title: "Search"
slug: "search"
description: "Add site-wide search with Pagefind or Hugo's built-in index."
weight: 280
lastmod: 2026-12-09T09:00:00+08:00
date: 2026-01-22T16:30:00+08:00
tags: ["guide", "search"]
---

{{< badge
  text="search"
  url="https://github.com/ZhenShuo2021/hugo-yore/blob/main/assets/yore/components/search/"
  variant="muted"
  appearance="accent"
  pill=true
>}}
{{< badge
  text="build.sh"
  url="https://github.com/ZhenShuo2021/hugo-yore/blob/main/build.sh"
  variant="muted"
  appearance="accent"
  pill=true
>}}

Your search runs entirely in the browser with no server required, supporting both [Pagefind](https://pagefind.app/) and [Hugo engines](https://gohugo.io/configuration/search/).

## Choosing a backend

Choose your search implementation based on your stability and indexing needs:

- Hugo Built-in Search: Zero extra build steps, but requires Hugo 0.172.0+ and is currently experimental. Only indexes Markdown contents (see [fields](https://gohugo.io/configuration/search/#fields)).
- Pagefind: Recommended for production stability and indexing non-Markdown content (e.g., generated HTML).

### Pagefind

Enable the search UI.

```yaml {title="hugo.yaml"}
params:
  searchEnabled: true
```

Install [Node.js](https://nodejs.org/en/download), then add Pagefind.

```sh
npm install -D pagefind
```

Add the scripts and run `npm run build`. Pagefind must run after Hugo.

```json {title="package.json"}
{
  "scripts": {
    "pagefind": "pagefind --site public",
    "build": "hugo --gc --minify && npm run pagefind",
    "dev": "hugo server"
  }
}
```

> [!IMPORTANT]
> Add the indexing step to the deployment script too. Without it, search does not appear on the deployed site.

### Hugo built-in search

Enable the index and select the backend. No other step is needed.

```yaml {title="hugo.yaml"}
search:
  enable: true
  fragments: true

params:
  searchEnabled: true
  searchBackend: hugo
```

`fragments: true` makes results jump to the matching heading.

## Excluding pages

Pagefind reads `pageNoList` from front matter.

```yaml {title="content/docs/draft/index.md"}
pageNoList: true
```

Hugo cannot filter by front matter. Exclude by path in the site config instead.

```yaml {title="hugo.yaml"}
search:
  excludes:
    - path: "{/docs/draft,/docs/draft/**}"
```
