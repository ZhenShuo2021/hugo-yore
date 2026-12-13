---
name: hugo-versioning
description: Explains Hugo's new versioning model and multidimensional content model through a runnable example site, because the official documentation is insufficient. Use when working with Hugo content versions, multidimensional content, or when version behavior is unclear.
---

# Hugo Versioning

Hugo documentation is insufficient. Clone the example site outside the project to understand its behavior:

```sh
git clone --single-branch -b hugo-forum-topic-56516 https://github.com/jmooring/hugo-testing /tmp/hugo-forum-topic-56516
```

`hugo build` does not display version information. This behavior is expected regardless of version configuration.
