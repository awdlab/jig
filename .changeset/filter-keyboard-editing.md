---
'@awdlab/jig': patch
---

<!-- author: Claude -->
<!-- email: noreply@anthropic.com -->
<!-- timestamp: 2026-12-27T04:14:37.000Z -->

**Filter field, filter builder: typing a space no longer closes the popover, and the keyboard opens the filter like a click does.** `Enter` and `Space` on the buttons inside the popover work, a readonly filter stays closed, and `cancel` restores the applied value after opening by keyboard. An inline `jig-filter-field` now shows a bound `value` and follows it.
