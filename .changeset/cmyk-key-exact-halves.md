---
"colord": patch
---

Fix: `toCmyk()` rounds a key that is exactly half up, so `hsl(0 0% 98.5%)` gives `k: 2`, not `k: 1`
