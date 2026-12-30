---
"@awdlab/jig": patch
"@awdlab/jig-mcp": patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-30T11:12:22.000Z -->

**Recurrence input: `[followStart]="false"` leaves the rule alone when the app changes the start.** By default, a new value that differs only in `start` is still applied like a start picked in the panel, which can change the pattern, the end date and the start itself. With the option off, the value is shown as it is and `valueChange` fires only for changes made in the panel.
