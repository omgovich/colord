---
"colord": minor
---

Mix unrounded channels and alpha in `mix()`, `tints()`, `shades()` and `tones()`, so results can shift slightly for colors with fractional channels or alpha: `#ff000080` and `#0000ff` mixed in RGB give `#5500aac0`, not `#5500aabf` ❤️ [@baimocn](https://github.com/baimocn)
