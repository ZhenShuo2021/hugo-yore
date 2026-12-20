---
title: Overview
slug: overview
weight: 40
date: 2026-01-15T14:45:00+08:00
lastmod: 2026-12-20T07:37:00+08:00
description: "Yore is a text-first Hugo theme built for reading and accessible navigation, with smooth page transitions through swup.js."
tags: ["concept", "introduction", "getting-started"]
---

Built for reading, not decoration.

Yore is a text-first Hugo theme. Every design decision starts from reading, and the accessibility experience has been tuned heavily.

## Why choose Yore

Text comes first. Compared with its competitors, Yore offers the following:

- **Reading first**: High-contrast text, an accessibility panel, accessible design throughout, offline browsing, PDF output, and llms.txt output.
- **AI-Ready**: A site has to serve both people and AI. Yore can output Markdown for every page and provides an llms.txt site index, so AI tools can reach your content more easily.
- **Smooth page transitions**: Client-side routing through [swup.js](https://swup.js.org/) removes the flash and stutter of full page reloads.
- **Easy maintenance**: Plain HTML, CSS, and JS keep the maintenance load low, and a bundled theme skill file describes the project structure.
- **Easy to modify**: Eight color themes, seven template extension points, and an entry point for custom CSS. Since Hugo lets you override templates, you can replace any page that doesn't fit your needs.
- **Build performance**: Hugo is written in Go and builds several times faster than JS-based frameworks. It also scales to large sites.

### Three content types

Yore supports blog, docs, and album layouts. You choose the [content type](../160-configuration/40-content-type/index.md) per section, so each kind of use is covered.

### Reading and accessibility

- 17:1 text contrast, well above the 7:1 that WCAG AAA requires.
- Keyboard focus is supported, and the landmark structure lets screen readers announce what they should, with nothing extra and nothing missing.
- A separate accessibility panel lets readers adjust font size, line height, contrast, motion, and link underlines.
- Page transitions through [swup.js](https://swup.js.org/) with no visible reload.

### Building large sites efficiently

Yore uses Hugo, which builds faster and scales better than JS frameworks by nature. Heavy use of caching also sets Yore apart from many Hugo themes. On a 4000-page documentation site, using an M1 MacBook Pro with 8 GB of memory, Yore builds in 7.7 seconds. See the [benchmark](../960-benchmark/index.md) page.

### AI-Ready

Docs in the AI era should be easy for people to read and easy for AI to access. Yore can output any page as Markdown, and the site supports an `llms.txt` index. See [AI-Ready](../200-features/340-ai/index.md).

### Multiple outputs

Yore supports several outputs for different needs. Beyond regular web pages and the Markdown output mentioned above, it has built-in [PDF export](../200-features/300-pdf-export/index.md) for documents that need to be kept or handed off.

The built-in service worker also caches files, so the site stays readable without a network connection.

### Tools for docs and long-form writing

Yore includes the following for building a full documentation site:

- Multilingual sites and RTL layout.
- [Versioning](../200-features/520-versioning/index.md) lets one site host several versions of the docs.
- [Multiple authors](../200-features/120-authors/index.md) can be set on a single article.
- [Search](../200-features/280-search/index.md) works with Pagefind or Hugo's built-in index.
- [Series](../200-features/200-series/index.md) and [archive pages](../200-features/240-archive/index.md) organize large numbers of articles.
- [Backlinks](../200-features/360-backlinks/index.md) and the [knowledge graph](../200-features/440-knowledge-graph/index.md) show how articles reference each other.
- [Stale content warnings](../200-features/220-stale-warning/index.md) remind readers when an article hasn't been updated for a long time.
- [Page actions](../200-features/320-page-action/index.md) offer copying the URL, copying the Markdown, and a link to the source file in the repository.
- Over 30 built-in [shortcodes](../240-shortcodes/_index.md) cover math, charts, and Mermaid diagrams. Each one has been tested for VoiceOver compatibility.

Don't worry about features you won't use. All assets load on demand, so unused features add nothing to the page.

### Deployment

- Perfect Lighthouse scores on both desktop and mobile.
- Images are resized at build time to reduce transfer size.
- A default [HTTP headers](../200-features/560-headers/index.md) template earns an A+ on [HTTP Observatory](https://developer.mozilla.org/en-US/observatory/analyze?host=yore.zsl0621.cc).
- A GDPR-compliant [cookie consent](../200-features/480-cookie-consent/index.md) banner.
- A [service worker](../200-features/400-service-worker/index.md) caches resources for offline use.
- Wide device support. An iPhone 8, which is 10 years old, still browses the site fine.

## Compared with other tools

In the interest of transparency, here are the cases where you shouldn't pick Yore:

- None of the advantages above matter for what you need.
- You need dependable, guaranteed development support. Yore has a single maintainer.
- Your site needs complex JavaScript, too complex for plain JS.
- You need custom features Hugo doesn't support, or you're worried about the maintenance burden of Hugo itself, for example its sometimes unclear template rules.

All four cases point to the same kind of tool: established docs tools like Docusaurus and VitePress.

## Next steps

Go to [Getting started](../80-getting-started/index.md) to install the theme, or browse the [features](../200-features/_index.md) and [configuration](../160-configuration/_index.md) pages.
