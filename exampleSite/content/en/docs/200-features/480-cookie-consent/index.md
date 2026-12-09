---
title: "Cookie Consent"
slug: "cookie-consent"
description: "GDPR cookie consent banner with swup.js compatible script gating."
weight: 480
date: 2026-11-30T12:00:00+08:00
tags: ["guide", "scripting", "privacy-compliance"]
---

{{< badge
  text="cookie-consent.ts"
  url="https://github.com/ZhenShuo2021/hugo-yore/blob/main/assets/yore/components/cookies/cookie-consent.ts"
  variant="muted"
  appearance="accent"
  pill=true
>}}
{{< badge
  text="cookie-helper.js"
  url="https://github.com/ZhenShuo2021/hugo-yore/blob/main/assets/yore/components/cookies/cookie-helper.js"
  variant="muted"
  appearance="accent"
  pill=true
>}}
{{< badge
  text="config.js"
  url="https://github.com/ZhenShuo2021/hugo-yore/blob/main/assets/yore/components/cookies/config.js"
  variant="muted"
  appearance="accent"
  pill=true
>}}
{{< badge
  text="translations"
  url="https://github.com/ZhenShuo2021/hugo-yore/blob/main/assets/yore/components/cookies/translations"
  variant="muted"
  appearance="accent"
  pill=true
>}}
{{< badge
  text="cookie-consent.html"
  url="https://github.com/ZhenShuo2021/hugo-yore/blob/main/layouts/_partials/components/cookie-consent.html"
  variant="muted"
  appearance="accent"
  pill=true
>}}

Yore integrates [vanilla-cookieconsent](https://cookieconsent.orestbida.com/) for GDPR-compliant cookie management. Built-in categories are `necessary`, `functional`, `analytics`, and `advertising`.

> [!IMPORTANT]
> 1. Google Ads related products are [not compatible](https://github.com/orestbida/cookieconsent/issues/562) with vanilla-cookieconsent.
> 2. Provide a cookie settings entry accessible from all pages to meet GDPR requirements.

## Configuration

Set `enable: true` and list the categories to expose to visitors. The default list is `necessary`, `functional`, and `analytics`.

```yaml {title="hugo.yaml"}
params:
  cookieConsent:
    enable: true
    categories:
      - necessary
      - functional
      - analytics
      - advertising
```

The order of `categories` is the order of the sections in the preferences modal. The banner text comes from the translation file that matches the language's `locale`, for example `en` or `zh-TW`.

## Preferences Button

The `cookie-settings` shortcode renders a button that opens the preferences modal. The button works on every swapped page.

```go-html-template
{{</* cookie-settings */>}}
{{</* cookie-settings title="Cookie Settings" */>}}
```

<!--
{{< cookie-settings >}}
{{< cookie-settings title="Cookie Settings" >}}
-->

## Built-in Behavior

Yore wires these features into the consent state.

- `functional`: Cookies starting with `yore-` are cleared on rejection. Repository cards such as `github` cache API responses in localStorage only when `functional` is accepted.
- `analytics`: Cookies matching `_ga` and `_gid` are cleared on rejection. `gtag.js` loads only after `analytics` is accepted.

`gtag.js` is configured with `params.analytics.gtag.id` and loads in production builds only. It is gated when `cookieConsent.categories` includes `analytics`. The `page_view` event for swup navigations is sent only after the script has loaded.

Analytics tools that do not require a consent banner, such as Plausible or Umami, are not managed by the banner. Link to the privacy policy in the footer and document which analytics are used there.

## Managing Scripts

Add `type="text/plain"` and `data-category` to a script to hold it back until the visitor accepts that category. Gated scripts work with swup.js navigation. After every page swap Yore activates the gated scripts that arrived with the page.

- A script in `<head>` runs once per session, however many pages the visitor opens.
- A script in page content runs each time that page is shown.
- A script waiting for consent runs as soon as the visitor accepts its category, on any page.
- The `!` prefix of `data-category` is not supported on pages reached by navigation.

```html {title="layouts/_partials/extend-head.html"}
<script
  type="text/plain" 
  data-category="analytics" 
  data-src="https://example.com/tracker.js">
</script>
```

> [!CAUTION]
> The default `_headers` Content-Security-Policy has no `unsafe-inline`. An inline gated script is blocked in production once activated. Prefer `data-src` and allow the host with `hugo.Store.Add "script-src" (slice "https://example.com")` in `extend-head.html`.

### Consent Helper

Use the `consent` helper when the logic depends on the page or must clean up on navigation. `yore-cookie` is available through the import map. Mark it as external when bundling.

| Method | Description |
|--------|-------------|
| `consent.onReady(fn)` | Runs `fn` once a consent decision exists. Runs immediately when consent was already given or when the banner is disabled. |
| `consent.isGranted(category)` | Returns whether the category is accepted. Defaults to `functional`. |

Run code on every page that needs consent with a route hook. The cleanup function runs before the next page is swapped in.

```go-html-template {title="layouts/_partials/extend-head.html"}
{{- $opts := dict "format" "esm" "minify" hugo.IsProduction "externals" (slice "yore-main" "yore-cookie") -}}
{{- with resources.Get "js/embed.js" | js.Build $opts | fingerprint -}}
  <script type="module" src="{{ .RelPermalink }}" integrity="{{ .Data.Integrity }}"></script>
{{- end -}}
```

```js {title="assets/js/embed.js"}
import { registerRouteHook } from 'yore-main';
import { consent } from 'yore-cookie';

registerRouteHook(() => {
  const target = document.querySelector('[data-embed]');
  if (!target) return;

  let cancelled = false;
  consent.onReady(() => {
    if (cancelled || !consent.isGranted('functional')) return;
    // render the embed into target
  });
  return () => {
    cancelled = true;
  };
});
```

See [Custom JS](../../320-advanced/120-customization/index.md#example-custom-js) for the swup lifecycle.

### Events

`cc:onConsent` fires on every full page load once consent exists. `cc:onChange` fires when the visitor updates preferences after consent was expressed. Register listeners once at the top level of a module script, never inside a route hook.

```js
window.addEventListener('cc:onConsent', () => {
  if (window.CookieConsent.acceptedCategory('analytics')) {
    // initialize analytics
  }
});
```

See [Callbacks and Events](https://cookieconsent.orestbida.com/advanced/callbacks-events.html) for all events.

## Advanced

A category is created in one of three ways: a simple category defined in configuration and translation files, a category registered with Yore's `addCategory` helper, or a full override of the config file.

`hugo.yaml` determines which built-in categories are enabled and in what order. The translation JSON defines their display text. The config file is optional.

### Create a Simple Category

To create a category called `foo`:

{{% steps number=true %}}

  {{< step >}}

  Append `foo` to `categories` in `hugo.yaml`.

  ```yaml {title="hugo.yaml"}
  params:
    cookieConsent:
      enable: true
      categories:
        - necessary
        - functional
        - analytics
        - foo
  ```

  {{< /step >}}

  {{< step >}}

  [Override][override] the theme's translation file and add an entry to `sections`. Copy the theme's file for the language first, because an override replaces the whole file.

  ```json {title="assets/yore/components/cookies/translations/en.json"}
  {
    // ...
    "preferencesModal": {
      "sections": [
        // new "foo" category
        {
          "title": "Category Foo",
          "description": "A custom category.",
          "linkedCategory": "foo"
        }
      ]
    }
    // ...
  }
  ```

  {{< /step >}}

  {{< step >}}

  Gate code on the category.

  ```js
  import { consent } from 'yore-cookie';

  consent.onReady(() => {
    if (consent.isGranted('foo')) {
      // ...
    }
  });
  ```

  {{< /step >}}

{{% /steps %}}

### addCategory

Yore calls the default export of `assets/yore/components/cookies/config.js` before the consent library starts. The function receives an `addCategory` helper that registers a category and, optionally, its preferences modal section.

```js {title="assets/yore/components/cookies/config.js"}
export default function ({ addCategory }) {
  addCategory({
    name: 'social_media',

    categoryConfig: {
      enabled: false,
      autoClear: {
        cookies: [{ name: /^__twitter_/ }, { name: /^__linkedin_/ }],
      },
    },

    section: {
      title: 'Social Media Cookies',
      description: 'Embedded posts and share buttons from social networks.',
    },
  });
}
```

| Parameter | Description |
|-----------|-------------|
| `name` | Category identifier. |
| `categoryConfig` | See the [category config reference](https://cookieconsent.orestbida.com/reference/configuration-reference.html#categories) for `enabled`, `readOnly`, `autoClear`, and `services`. |
| `section` | Accepts `title` and `description`. See the [section reference](https://cookieconsent.orestbida.com/reference/configuration-reference.html#translation-preferencesmodal-sections). When given, no `hugo.yaml` or translation entry is needed. The section is appended after the sections from the translation file. |

Omit `section` to keep the text in the translation file. In that case the category must also be listed in `categories` in `hugo.yaml`, otherwise its section is dropped.

[override]: ../../320-advanced/120-customization/index.md#override-templates
