---
"colord": minor
---

Reject color objects with a non-numeric channel or alpha instead of reading it as 0, so `{ r: 255, g: 0, b: 0, a: null }` is now invalid and falls back to black, not to a transparent red ❤️ [@baimocn](https://github.com/baimocn)
