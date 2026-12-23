---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T03:15:36.000Z -->

**`jigTooltip` stays hidden until it has its position.** While the position was still being computed, the tooltip could appear in the top left corner of the page for a moment.
