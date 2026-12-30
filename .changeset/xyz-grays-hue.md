---
"colord": patch
---

Fix: white and light grays parsed from an XYZ object have no hue, so D50 white is `hsl(0, 0%, 100%)`, not `hsl(180, 100%, 100%)`, and `darken()` keeps them gray ❤️ [@loocnguyn](https://github.com/loocnguyn)
