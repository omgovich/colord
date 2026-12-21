---
"colord": patch
---

Fix: `toHex()` writes the alpha byte nearest to the alpha, so `rgb(0 0 0 / 6.86%)` gives `#00000011`, not `#00000012`, and an alpha like `0.999` whose byte is 255 drops the alpha pair
