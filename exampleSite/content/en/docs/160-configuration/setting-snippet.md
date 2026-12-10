---
title: setting-snippet
build: 
  render: never
  list: never
---

```yaml {id="main-setting"}
# =============================================================================
# See full options in https://gohugo.io/configuration/all/
# 1. [advanced] = Advanced setting, safe to ignore
# 2. Note on language: all language keys are lowercased by Hugo internally,
#    so keeping every language-related setting in lowercase is the most
#    consistent approach. The only place that should use uppercase (en-US, zh-TW)
#    is the "locale" setting, which is used directly in templates.
# =============================================================================
baseURL: https://yore.zsl0621.cc/
defaultContentLanguage: en

# pluralizeListTitles: true  # Auto-pluralize list page titles (e.g., "Post" to "Posts")
capitalizeListTitles: false

summaryLength: 30
enableRobotsTXT: true
hasCJKLanguage: false # Enable for Chinese, Japanese, or Korean content to improve word count accuracy. Can be overridden in each language config.
enableEmoji: true

# =============================================================================
# Last modification date
# =============================================================================
# Automatically set the front matter lastmod field to the Git modification date.
# enableGitInfo: true
# frontmatter:
#   lastmod: ['lastmod', ':git', ':fileModTime', ':default']

# =============================================================================
# Pagination
# =============================================================================
pagination:
  pagerSize: 20
  path: 'p'

# =============================================================================
# Taxonomies
# =============================================================================
taxonomies:
  tag: tags
  category: categories
  series: series
  author: authors

# =============================================================================
# Sitemap
# =============================================================================
sitemap:
  changefreq: weekly
  filename: sitemap.xml
  priority: 0.5

# =============================================================================
# Outputs
# =============================================================================
outputs: # Custom output formats per page type
  home:
    - HTML
    - RSS
    - backlinks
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

# =============================================================================
# Page Configuration
# =============================================================================
# Correct page order on blog pages
page:
  nextPrevInSectionSortOrder: asc
  nextPrevSortOrder: asc

# =============================================================================
# Permalinks
# =============================================================================
# https://gohugo.io/configuration/permalinks/
# The default is good for a personal blog

# =============================================================================
# Cascade
# =============================================================================
# IMPORTANT: Earlier items take precedence over later ones; later items cannot override earlier ones.
# Front matter settings
cascade:
  # Set `dateFormat` for different areas
  - params:
      dateFormat: 2006 · 01.02
    target:
      path: '{/gallery}'
      kind: section
      sites:
        matrix:
          languages: '{zh-tw}'
  - params:
      dateFormat: 2006 年 1 月 2 日
    target:
      kind: section
      path: '{/docs,/docs/**}'
      sites:
        matrix:
          languages: '{zh-tw}'
  - params:
      dateFormat: 2006-01-02
    target:
      kind: section
      sites:
        matrix:
          languages: '{zh-tw}'
  - params:
      dateFormat: 2006 年 1 月 2 日
    target:
      kind: page
      sites:
        matrix:
          languages: '{zh-tw}'
  # Set `docsNavCollapsed`` to true for all docs sections
  - params:
      docsNavCollapsed: true
    target:
      path: '{/docs/**}'
      kind: section
  # Set `metaRobots` to empty for main sections
  - params:
      metaRobots: ''
    target:
      path: '{/blog,/blog/**,/docs,/docs/**}'
  # Set `metaRobots` to noindex to maintain a clean SEO result
  - params:
      metaRobots: noindex
    target:
      kind: '{taxonomy,term,section}'

# =============================================================================
# Markup Configuration
# =============================================================================
# Rules for converting Markdown to HTML
# [advanced] Pre-tuned defaults, no changes needed for most users.
markup:
  highlight:
    noClasses: false
  tableOfContents:
    startLevel: 2
    endLevel: 4
  goldmark:
    parser:
      wrapStandAloneImageWithinParagraph: false
      attribute:
        block: true
    renderer:
      unsafe: true # Allow raw HTML in Markdown. Required for some shortcodes (e.g. nested) to render.
    extensions:
      passthrough:
        enable: true
        delimiters:
          block:
            - ['\[', '\]']
            - ['$$', '$$']
          inline:
            - ['\(', '\)']
      typographer: # Customizes typographic quote characters. Removing this reverts to default curly quotes
        apostrophe: "'"
        leftDoubleQuote: '"'
        leftSingleQuote: "'"
        rightDoubleQuote: '"'
        rightSingleQuote: "'"

# =============================================================================
# Theme Parameters
# =============================================================================
search: # Hugo built-in search index, requires searchBackend: hugo in params
  enable: true
  fragments: true
  includes:
    - kind: page
    - kind: section

params:
  logo: /img/logo.svg # Path to the site logo image (assets/img/logo.svg -> /img/logo.svg)
  logoDark: /img/logo-dark.svg # Path to the dark mode logo
  # Setting logoDark makes page load both logos, which hurts LCP.
  # Prefer a single logo that works in both light and dark modes.
  logoWidth: 200 # Logo width to prevent layout shift
  logoHeight: 100 # Logo height to prevent layout shift
  blogLayout: 3-col # Overall site column layout. [2-col | 3-col]

  # Theme
  themeColorScheme: latex # Color palette for the theme. [avocado | congo | fire | latex | one-light | wood]
  themeLightDarkMode: light # Default color mode on first visit. [light | dark | device]
  themeLightDarkSwitcher: true # Show a button letting visitors toggle light/dark/device mode

  # Author
  # See https://yore.zsl0621.cc/docs/features/authors/

  # Image
  imageFeatured: /img/07.webp # Default featured image used when a page doesn't set its own
  imageSocial: /img/07.webp # Default image used for social share previews (OpenGraph/Twitter card)
  # imagePosition: 50% 50% # Default CSS object-position for images, same syntax as Mozilla object-position
  imageOptimization: true # Automatically resize/optimize images referenced via Hugo image processing
  imageOptimizationMD: true # Also apply image optimization to images embedded in Markdown content
  imageLightbox: true # Clicking an image opens it in a fullscreen lightbox
  imageHotlink: false # Hotlink images from external sources instead download it at build time

  # search
  searchEnabled: true # Enable the site search feature
  searchBackend: hugo # [pagefind | hugo] hugo uses the built-in search index (Hugo 0.172.0+)

  # Homepage
  homepageLayout: classic # Homepage layout style. [card | classic | void]
  homepageTitle: Hugo Theme Yore # Title text shown on the homepage
  homepageImage: /img/07.webp # Hero/banner image shown on the homepage
  homepageShowMoreLink: docs # Where the homepage "more" link points to
  homepageTagline: | # Short tagline shown under the homepage title, supports multiple lines
    A feature rich yet clean theme  
    focus on reading

  # Header
  headerLayout: hideOnScroll # Header behavior on scroll. [sticky | static | hideOnScroll]
  # headerTitle: The display name in site header
  headerShowTitle: false # Show the site title text in the header
  headerMenuHighlight: true # Highlight the current section in the header menu

  # Page
  pageHeroStyle: disable # Hero banner style on regular pages. [background | big | disable]
  pageTOCStyle: top # Table of contents placement. [top | sidebar | disable]
  pageKgStyle: disable # Knowledge graph / backlink panel placement. [bottom | sidebar | disable]
  pageSeriesStyle: both # Where to show the series navigation on a page. [top | bottom | both | disable]
  pageShowMeta: true # Show page metadata (e.g. date, author)
  pageShowTags: true # Show the page's tags
  pageShowCategories: true # Show the page's categories
  pageShowNext: true # Show a link to the next page
  pageShowAuthors: true # Show the page's author(s)
  pageShowActions: true # Show page action buttons (e.g. source link, copy link)
  pageShowBacklinks: true # Show backlink tracking/display between pages
  staleContentWarning: false # Show a warning when an article has not been updated in staleDays
  staleDays: 365 # Number of days before an article is considered stale
  pageShowRelated: true # Show a "related articles" section
  pageRelatedLimit: 3 # Maximum number of related articles to show

  # Docs
  # docsIcon: "xmark" # Icon shown in the docs nav bar
  # docsNavClass: "bg-success" # Extra classes applied to the docs nav
  docsAutoCollapseCategories: true # Automatically collapse other categories in the docs nav when one is expanded
  docsSidebarHidable: true # Show a button that hides the docs sidebar on desktop on desktop

  # These are parameters in https://gohugo.io/methods/pages/
  # sectionSortBy: Weight # Field used to sort pages within a section. [Date | ExpiryDate | Lastmod | Length | LinkTitle | PublishDate | Title | Weight | Param.[FRONT_MATTER_KEY]]
  # sectionSortOrder: asc # Sort direction for sectionSortBy. [asc | desc]
  # sectionGroupBy: Date # Field used to group pages within a section. [Date | ExpiryDate | Lastmod | PublishDate | Param.[FRONT_MATTER_KEY]]
  # sectionGroupLayout: January 2006 # Go time-layout string used to format group headings, e.g. "2006年1月" for zh-tw. See https://gohugo.io/methods/time/format/#layout-string
  # sectionGroupOrder: desc # Sort direction for the groups themselves. [asc | desc]

  # Footer
  footerShowCredit: true # Show a "powered by" Yore credit line in the footer
  footerCopyrightText: Copyright © 2025 Yore. All rights reserved. # Copyright text shown in the footer

  # Misc
  accessibilityEnabled: true # Enable accessibility enhancement toggles
  breadcrumb: true # Show breadcrumb navigation
  breadcrumbSchema: true # Emit breadcrumb structured data (schema.org) for SEO
  codeCopy: true # Show a "copy" button on code blocks
  readingProgress: true # Show reading progress on scroll to top button
  externalLinkMarker: ' ↗︎' # Marker appended to external links. Set to an empty string to disable.
  externalLinkWarning: true # Show a confirmation dialog before opening an external link.
  mathEnabled: false # Load the math rendering library on every page
  mermaidZoom: true # Enable pan and zoom controls on mermaid diagrams
  menuHighlight: true # Highlight the current page's entry in the navigation menu
  scrollToTop: true # Show a "scroll to top" button
  tocHighlight: true # Highlight the current section in the table of contents while scrolling
  footnoteTooltip: true # Show footnote content in a hover tooltip instead of only jumping to it
  hugoTailwind: false # Use Hugo's built-in Tailwind CSS pipeline
  versionSwitcher: false # Show a version switcher for versioned docs
  repoURL: https://github.com/ZhenShuo2021/hugo-yore/blob/main # Page actions: Base URL to the repository's branch root, used to build "edit this page" / source links
  repoSubdir: exampleSite # Page actions: Path from the repository root to the Hugo project directory. Leave empty if the site is in the repo root
  cookieConsent:
    enable: true # Show a cookie consent dialog
    categories: # Cookie categories offered in the consent banner
      - necessary
      - functional
      - analytics
      - example_basic
      - example_social_media
      - example_marketing
      # - advertising
  # analytics: # Production builds only. Enabled when `id` is set; `src` is optional (self-host / proxy)
  #   gtag: # Google tag
  #     id: G-XXXXXXXXXX
  #     # sendPageView: true
  #   plausible:
  #     id: XXXXX # From the pa-XXXXX.js script URL in Site Installation
  #     # endpoint: /api/event
  #   umami:
  #     id: 00000000-0000-0000-0000-000000000000
  #     # hostUrl: https://stats.example.com
  #     # autoTrack: true
  #     # domains: [example.com]
  #     # tag: ""
  #     # doNotTrack: false
  #     # performance: false
  #     # excludeSearch: false
  #     # excludeHash: false
  #     # cache: false
  # metaRobots: index, follow # Default value for the meta robots tag

  renderHook: # Custom render hooks for Markdown elements
    table:
      center: false # Center-align columns except the first column
      merge: false # Enable table cell merging via ^ and < syntax
      compact: false # Render table in compact style

  sw: # Service Worker
    enable: false # Enable the service worker (offline support, caching)
    precache:
      # Proactively precache all HTML pages in the background. Pages are fetched idly
      # to avoid competing with user-initiated requests.
      html: true
      # Precache the selected JS/CSS resources
      assets: true

# =============================================================================
# Languages Configuration
# =============================================================================
languages:
  # Language-specific configuration
  en:
    locale: en # the region subtag MUST be uppercase, e.g. en-US
    label: English
    direction: ltr
    weight: 1
    title: Yore
    params:
      description: A powerful, lightweight theme for Hugo.
    menus:
      # Header navigation links ordered by weight (lowest first).
      main:
        - name: Blog
          pageRef: /blog
          weight: 20
          params:
            # url: /url/to/override/pageRef # Extra url setting to override the URL of pageRef

        - name: Docs
          pageRef: /docs
          weight: 40
          params:
            # icon: code # Icon to display, named "code"
            collapsed: true # Whether the nested menu is collapsed by default on mobile

        # Nested menu
        - name: Getting Started
          parent: Docs
          pageRef: /docs/80-getting-started
          weight: 20
        - name: Configuration
          parent: Docs
          pageRef: /docs/160-configuration
          weight: 40

        # Icon links, no pageRef, must use an identifier
        - identifier: Link to Github repository
          url: https://github.com/ZhenShuo2021/hugo-yore
          weight: 1000
          params:
            icon: github

      # Bottom navigation links displayed before copyright.
      footer:
        - name: About
          pageRef: /about
          weight: 1
        - name: Archive
          pageRef: /archive
          weight: 5
        - name: Authors
          pageRef: /authors
          weight: 7
        - name: Tags
          pageRef: /tags
          weight: 10
        - name: Privacy
          pageRef: /privacy
          weight: 15
        - name: RSS
          url: /index.xml
          weight: 20

  # Multilingual site
  # zh-tw:
  #   locale: zh-TW # the region subtag MUST be uppercase
  #   label: 简体中文
  #   direction: ltr
  #   weight: 2
  #   title: Yore
  #   hasCJKLanguage: true
  #   params:
  #     description: 一个强大、轻量级的 Hugo 主题。
  #     # Display date format. See https://gohugo.io/functions/time/format/
  #     # Support localization and can be overridden by front matter.
  #     # Tip: use hugo cascade to specify the target
  #     dateFormat: 2006 年 1 月 2 日
  # 
  # .... and more settings

module:
  imports:
    - path: github.com/ZhenShuo2021/hugo-yore
```
