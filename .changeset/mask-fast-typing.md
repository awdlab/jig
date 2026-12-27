---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-27T00:00:00.000Z -->

**Calendar, time input and mask input: fast typing over a value no longer loses a digit.** Typing `2027` as the year could give `027`, because the control got its previous value back while you were typing.
