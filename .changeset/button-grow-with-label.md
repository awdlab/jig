---
'@awdlab/jig': patch
'@awdlab/jig-themes': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-26T22:15:23.000Z -->

**Buttons grow when their label wraps.** The control height is now a minimum instead of a fixed height, so a label on two or three lines stays inside the button. Buttons with one line and icon buttons look the same as before. If you set a smaller `height` on a button in your own CSS, set `min-height` as well.
