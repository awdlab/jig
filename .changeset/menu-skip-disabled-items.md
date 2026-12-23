---
'@awdlab/jig': patch
---

<!-- author: rauljimm -->
<!-- email: 195870715+rauljimm@users.noreply.github.com -->
<!-- timestamp: 2026-12-22T23:51:13.000Z -->

**Menu arrow keys skip disabled items.** `ArrowDown` and `ArrowUp` in `jig-menu` now move to the next enabled item. Before, the focus stayed in front of a disabled one, so the items behind it were out of reach.
