---
"colord": patch
---

Fix: an alpha that is exactly half way between two thousandths rounds up, so `rgb(0 0 0 / 1.45%)` has the alpha 0.015, not 0.014 ❤️ [@bardrop](https://github.com/bardrop)
