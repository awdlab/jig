---
'@awdlab/jig': patch
'@awdlab/jig-themes': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T02:45:00.000Z -->

**Themes now set `box-sizing: border-box` globally.** Controls keep their size in apps without a CSS reset; until now list items, calendar, table, tabs, switch and others grew by their padding and border. If your app has no such reset, your own elements switch to `border-box` too, so elements with a fixed size plus padding or a border get smaller. The rule has no specificity, so any `box-sizing` in your own unlayered CSS still wins. With a `styleScope`, it only applies inside that scope.
