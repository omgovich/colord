---
"colord": patch
---

Fix: `toLch()` and `toLchString()` take the chroma and hue from the unrounded Lab axes, so `#0000e1` has the chroma 119.37, not 119.36 ❤️ [@tathankochi](https://github.com/tathankochi)
