---
name: yore-css
description: CSS architecture, Tailwind CSS v4, and design token system reference for hugo-theme-yore. Use when working on CSS, styling, color tokens, dark mode, theme customization, or any design system questions. Triggers for questions about CSS architecture, cascade layers, token layers, semantic token usage, or the @theme static block.
---

# Yore CSS

## Tailwind CSS v4 Setup

- Entry: `assets/yore/core/tailwind/main.css` imports `tailwindcss`, then `theme.css`, `typography.css`, components
- Dark mode variant: `@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));`
- Theme tokens defined in `theme.css` using `@theme static { ... }`
- Source scanning uses `hugo_stats.json`; homepage partials excluded via `@source not`
- `compiled.css` is shipped prebuilt; `site.Params.hugoTailwind` (Hugo `css.TailwindCSS`) is the documented not-recommended alternative, see CSS Architecture

## CSS Architecture

Yore supports two CSS approaches: pre-built Tailwind (default, `hugoTailwind: false`) and building Tailwind via Hugo (`hugoTailwind: true`).

The pre-built approach runs `pnpm run build:css` manually **outside the Hugo pipeline**, and the generated output is then `@import`ed into **main-bundle.css**.

The Hugo build approach uses Hugo's `css.TailwindCSS` to generate CSS without running `pnpm run build:css`, producing a standalone CSS file that is not `@import`ed by `main-bundle.css`.

Cascade layers (default mode): Tailwind layers, then `yore` (theme CSS imported with `layer(yore)`), then `a11y`; unlayered CSS (scheme files, `custom.css`) beats all.

Where things live:

| What                              | Where                                                                  |
| --------------------------------- | ---------------------------------------------------------------------- |
| Color palette per scheme          | `core/css/schemes/<name>.css`, scoped to `html[data-color-scheme='<name>']` (attribute set in `baseof.html`) |
| Semantic tokens per theme         | `core/css/tokens.css`                                                  |
| Tailwind token mapping            | `core/tailwind/theme.css`                                              |
| Global element styles             | `core/css/base.css`                                                    |
| Reusable atomic classes (`yr-*`)  | `core/css/utilities.css`                                               |
| Component / shortcode CSS         | `components/<n>/`, `shortcodes/<n>/`, imported in `core/css/main.css`  |
| Prose / admonition styles         | `core/tailwind/typography.css`, `core/tailwind/components/admonition.css` |
| Theme default tweaks (font, link underline, tables) | `overrides/custom-advanced.css`; override with an empty file to disable |
| User CSS (loaded last)            | `overrides/custom.css` |

---

## Design Token System

Three layers:

1. **Raw palette** (`--clr-*`): defined in `assets/yore/core/css/schemes/<name>.css`, selected by `params.themeColorScheme`.
   Scales: `neutral`, `accent`, `brand` (50–950, 33 tokens in total)
2. **Tailwind theme** (`--color-*`): mapped in `theme.css` `@theme static` block, consumed as Tailwind utilities
3. **Semantic tokens** (`--background`, `--foreground`, etc.): set per theme in `tokens.css` using
   `html[data-theme='light']` / `html[data-theme='dark']`

### Key semantic tokens

| Token                                    | Purpose                               |
| ---------------------------------------- | ------------------------------------- |
| `--background` / `--foreground`          | Page background & body text           |
| `--card` / `--card-foreground`           | Article lists, sidebar cards          |
| `--muted` / `--muted-foreground`         | Code blocks, ToC bg / dates, captions |
| `--primary` / `--primary-foreground`     | CTA buttons                           |
| `--secondary` / `--secondary-foreground` | Cancel/secondary buttons              |
| `--border`                               | General borders                       |
| `--link` / `--link-hover`                | Link color                            |
| `--sidebar-*`                            | Sidebar/ToC component tokens          |
| `--destructive`                          | Error states                          |

### Usage pattern

```html
<!-- Always prefer semantic tokens -->
<div class="bg-background text-foreground border-border">

<!-- Raw palette only when no semantic token fits -->
<div class="bg-neutral-100 text-neutral-400">
```

Dark mode is fully automatic via `data-theme` — no `dark:` prefix needed for semantic token utilities.

### Homepage exception

`_partials/home/` uses **plain CSS only**. `@source not` excludes it from Tailwind scanning.
