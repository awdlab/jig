---
'@awdlab/jig': patch
'@awdlab/jig-themes': patch
'@awdlab/jig-playwright': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T02:08:49.132Z -->

**The planner's month view can be swiped (#164).** With `swipe="full"` or `swipe="grid"` the neighbouring month follows the finger, and `step()` slides to it. `grid` leaves out the neighbour's items until it has come to rest, which is cheaper with many items. The movement is set with `--jig-planner-swipe-duration` and `--jig-planner-swipe-easing`.
