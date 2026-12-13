---
name: sandbox-env
description: Sets up Hugo, Go, and pnpm and builds exampleSite inside the sandboxed environment, where go.dev and proxy.golang.org are blocked. Use only when `/mnt/user-data` exists, before running any Hugo, pnpm, or i18n command.
---

# Sandbox Environment

Do not run `build.sh` or `hugo mod get`. `go.dev` and `proxy.golang.org` are blocked.

## Setup

Run once. The script installs Hugo (version from `build.sh`), Go from conda-forge, pnpm through corepack, the `zstandard` Python package, and the project dependencies. It is safe to re-run and ends with a `setup ok` line.

```sh
bash "$(git rev-parse --show-toplevel)/.claude/skills/sandbox-env/scripts/setup.sh"
```

In each new shell:

```sh
source "$(git rev-parse --show-toplevel)/.claude/skills/sandbox-env/scripts/env.sh"
```

Execute `setup.sh`, do not read it. Read it only when it fails.

## Build exampleSite

```sh
REPO=$(git rev-parse --show-toplevel)
export HUGO_IGNORELOGS=fetch-fail
```

Full:

```sh
hugo -s "$REPO/exampleSite" -d /tmp/example-pub --gc
```

Fast, English only:

```sh
HUGO_DISABLELANGUAGES="zh-tw" hugo -s "$REPO/exampleSite" -d /tmp/example-pub --gc
```

Fast, skip everything except the homepage; used for isolated testing of shortcode rendering (combinable with the English-only variant):

```sh
HUGO_DISABLEKINDS='["section","page","rss","term","taxonomy"]' hugo -s "$REPO/exampleSite" -d /tmp/example-pub --gc
```

## Rebuild CSS

```sh
pnpm build:css
```

## i18n

```sh
node scripts/manage-i18n.js && git checkout scripts/i18n_input.txt
```
