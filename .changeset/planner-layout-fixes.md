---
'@awdlab/jig': patch
'@awdlab/jig-themes': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-26T22:17:55.000Z -->

**Planner: layout fixes in all views.** The "+N more" list scrolls instead of squashing its rows and stays inside narrow screens. The month adjusts its rows when its height changes and when it is printed, and fills the planner with `swipe` on. A timed event shorter than 24 hours that runs past midnight is shown on its start day, with its time. In the day and week views, large hour labels widen the gutter instead of being cut off, events over several days keep their title in view, and a sideways swipe no longer goes back in the browser history while the grid has nothing to scroll sideways.
