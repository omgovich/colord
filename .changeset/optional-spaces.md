---
"colord": patch
---

Fix: parse colors with no space after a percentage or before a sign, as minifiers print them, so `oklch(70%.1 150)` is valid ❤️ [@bardrop](https://github.com/bardrop)
