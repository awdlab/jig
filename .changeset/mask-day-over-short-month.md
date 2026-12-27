---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-26T22:30:00.000Z -->

**Calendar and mask input: a day of 29 to 31 can be typed over a shorter month.** Typing `31032027` over 15/02/2027 now gives 31/03/2027 in day-first formats. The month, or the year for February 29, empties until you type it; a day that does not exist, such as 31/02, becomes the last day of the month.
