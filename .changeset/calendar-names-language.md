---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T04:00:00.000Z -->

**The calendar names its grid and days in jig's language.** The accessible names of the day grid and of each day followed the browser language, so a German calendar was read out as "Monday, November 23, 2026" in an English browser. They now use the language set for jig, also after `setLanguage()`.
