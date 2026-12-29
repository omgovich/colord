---
"colord": patch
---

Fix: `toLch()` and `toLchString()` take the chroma and hue from the unrounded Lab axes, so `#277985` has the chroma 26.33, not 26.34 ❤️ [@tathankochi](https://github.com/tathankochi)
