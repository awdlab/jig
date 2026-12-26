---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-26T22:30:00.000Z -->

**Number input: a misplaced group separator is invalid instead of being dropped.** In an English locale `1,5` used to become 15; now the field goes back to its last value, while `1,500` is still 1500. The same goes for `1.5` in German. Negative numbers in locales with their own minus sign, such as Swedish, can be edited again.
