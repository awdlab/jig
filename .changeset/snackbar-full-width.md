---
'@awdlab/jig': patch
'@awdlab/jig-themes': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T00:45:00.000Z -->

**Snackbars use the available window width before their text wraps.** On narrow screens the snackbar host was limited to half of the window. It now grows up to `35rem` or the window width minus a gap on each side, in the nova, shade and material themes.
