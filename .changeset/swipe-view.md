---
'@awdlab/jig': patch
'@awdlab/jig-themes': patch
'@awdlab/jig-playwright': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T11:00:00.000Z -->

**New `jig-swipe-view` (beta): swipe through your own pages.** One template renders a numbered row of pages, and the neighbouring page follows the finger. It has `min`, `max` and `loop`, `step()` for buttons, and a `state` per page so expensive content can wait until the page is at rest. The planner's month view now uses it; its API and behaviour stay the same.
