---
"colord": patch
---

Fix: a `NaN` axis or chroma in a LAB, LCH, OKLab or OKLCH object counts as 0, so `{ l: 50, a: NaN, b: 0 }` is `#777777`, not `#000000` ❤️ [@Writepro](https://github.com/Writepro)
