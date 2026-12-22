---
"colord": patch
---

Fix: `toOklch()` and `toOklchString()` take the chroma and hue from the unrounded OKLab axes, so `#00006c` has the chroma 0.16641, not 0.1664 ❤️ [@basil-k-aji-dev](https://github.com/basil-k-aji-dev)
