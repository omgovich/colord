---
"colord": patch
---

Fix: `mix()` at a ratio of `0` or `1` returns the color unrounded, so `.mix("#fff", 0).darken(0.1)` gives the same result as `.darken(0.1)` ❤️ [@tgolob](https://github.com/tgolob)
