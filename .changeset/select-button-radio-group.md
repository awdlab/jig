---
'@awdlab/jig': patch
'@awdlab/jig-themes': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T12:00:00.000Z -->

**Select button is exposed as a radio group instead of a group of switches.** The group has `role="radiogroup"` and each option `role="radio"`, and arrow keys, Home and End now select as they move. With `allowUnselect` the options are buttons with `aria-pressed`, arrow keys only move focus, and clicking the selected option now really clears the value to `null` (it only looked unselected before). Tests that look up options with `role="switch"` need the new roles. Custom themes that style a read-only toggle button by `[aria-readonly='true']` should use `[data-readonly]`.
