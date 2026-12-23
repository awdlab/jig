---
'@awdlab/jig': patch
'@awdlab/jig-themes': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T02:45:00.000Z -->

**Controls keep their size in apps without a global `border-box` reset.** Every theme now sizes the controls' own elements by their border box, so no reset has to be added to the app. List items, calendar, table, tabs, switch and others no longer grow by their padding and border. The rule has no specificity, so your own CSS still wins, and content you place inside a control is not touched.
