---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T05:00:00.000Z -->

**Filter dates show in jig's language.** The chips of `jig-filter-bar` and the summary of `jig-filter-builder` formatted dates in the browser language, so a German app in an English browser showed "12/24/2026". They now use the language set for jig, also after `setLanguage()`. `formatConditionValue()` takes the locale as an optional third argument.
