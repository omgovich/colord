---
"colord": patch
---

Fix: `mix()` mixes the unrounded channels and alpha instead of rounding both inputs first, so a color mixed with itself is unchanged ❤️ [@baimocn](https://github.com/baimocn)
