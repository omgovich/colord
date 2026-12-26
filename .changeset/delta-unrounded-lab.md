---
"colord": patch
---

Fix: `delta()` compares the unrounded LAB colors, so `#112299` and `#14259c` differ by 0.009, not 0.008 ❤️ [@loocnguyn](https://github.com/loocnguyn)
