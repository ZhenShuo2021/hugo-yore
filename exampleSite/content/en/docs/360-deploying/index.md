---
title: "Deploying"
slug: "deploying"
description: "Deploy your Hugo site."
weight: 360
date: 2026-01-22T16:30:00+08:00
tags: ["guide", "hosting"]
---

## Prerequisites

Before deploying, make sure your site builds locally with `hugo` without errors.

## Deploy to GitHub Pages

GitHub Pages builds your site using GitHub Actions.

1. In your repository, go to **Settings > Pages**.

2. Under **Build and deployment**, set the source to **GitHub Actions**.

3. Create `.github/workflows/deploy.yml`. The workflow has two jobs: `build` checks out the repo, installs Hugo, Node dependencies and Playwright, builds the site, runs Pagefind, generates the PDF, and uploads the output as an artifact. `deploy` then publishes that artifact to GitHub Pages.

    ```yaml {title=".github/workflows/deploy.yml"}
    name: Build and deploy
    on:
      push:
        branches:
          - main
      workflow_dispatch:

    permissions:
      contents: read
      pages: write
      id-token: write

    concurrency:
      group: build-${{ github.ref }}
      cancel-in-progress: false
    defaults:
      run:
        shell: bash
    jobs:
      build:
        runs-on: ubuntu-latest
        permissions:
          contents: read
          pages: read
        env:
          GO_VERSION: 1.25.0  # matches the version in go.mod
          HUGO_VERSION: 0.166.0  # 0.172.0+ if using Hugo's built-in search
          NODE_VERSION: 24
          TZ: Asia/Taipei
        steps:
          - name: Checkout
            uses: actions/checkout@v7
            with:
              submodules: recursive
              # fetch-depth: 0  # Optional, for enableGitInfo

          - name: Setup Pages
            id: pages
            uses: actions/configure-pages@v6

          - name: Setup NodeJS
            uses: actions/setup-node@v6
            with:
              node-version: ${{ env.NODE_VERSION }}
              cache: 'npm'

          - name: Setup Go
            uses: actions/setup-go@v7
            with:
              go-version: ${{ env.GO_VERSION }}

          - name: Setup Hugo
            uses: peaceiris/actions-hugo@v3
            with:
              hugo-version: ${{ env.HUGO_VERSION }}
              extended: true

          - name: Install dependencies
            run: npm ci --ignore-scripts

          - name: Build
            run: hugo build --gc --minify --baseURL "${{ steps.pages.outputs.base_url }}/"

          - name: Pagefind
            run: npx pagefind --site public

          - name: Install Chromium for Playwright
            run: npx --no-install playwright install --with-deps chromium

          - name: Install qpdf
            run: sudo apt-get update && sudo apt-get install -y qpdf

          - name: Build PDFs
            run: |
              # Reproducible creation/modification dates
              export SOURCE_DATE_EPOCH="$(git log -1 --format=%ct)"
              npm run pdf
              ls -lh public/pdf

          - name: Upload artifact
            uses: actions/upload-pages-artifact@v5
            with:
              include-hidden-files: false
              path: ./public

      deploy:
        needs: build
        runs-on: ubuntu-latest
        concurrency:
          group: pages
          cancel-in-progress: false
        permissions:
          pages: write
          id-token: write
        environment:
          name: github-pages
          url: ${{ steps.deployment.outputs.page_url }}
        steps:
          - name: Deploy to GitHub Pages
            id: deployment
            uses: actions/deploy-pages@v5
    ```

4. Commit and push the file. GitHub Actions will trigger automatically.

## Deploy to Other Hosting Services

See Hugo's [official tutorial](https://gohugo.io/host-and-deploy/). Add `npm run pagefind` and `npm run pdf` to your build step to generate the search index and the PDF.
