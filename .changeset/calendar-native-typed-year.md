---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-27T00:00:00.000Z -->

**A year typed into the calendar's native date field is kept.** With `native="always"`, or on a touch device with a keyboard, typing 2027 ended up as 1907. The field and the value now wait until the year has four digits, and a year left half typed goes back to the value that is still set.
