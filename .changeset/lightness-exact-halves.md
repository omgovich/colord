---
"colord": patch
---

Fix: `toHsl()`, `toHsv()` and `toHwb()` round a lightness, value, whiteness or blackness that is exactly half up, so `hsl(0 0% 0.5%)` gives `l: 1`, not `l: 0` ❤️ [@samipuro](https://github.com/samipuro)
