---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-26T22:41:02.000Z -->

**Planner: days and times.** Slots that do not exist on the day the clocks go forward are skipped instead of having a wrong name, and a time in that hour becomes the moment of the change. `scrollTime` is applied again when the visible days change, until the user scrolls. The agenda writes its dates in the order of the locale.
