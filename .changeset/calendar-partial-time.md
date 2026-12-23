---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T01:30:00.000Z -->

**Clearing the calendar's time field keeps the selected date.** Pressing Backspace on the hour, or emptying the native time field, set the calendar's value to `null`, and typing a new time did not bring the date back. The value now stays until a complete time is entered, and leaving the field before that shows the time still set.
