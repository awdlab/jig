---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T00:19:00.000Z -->

**`pt` `$classes` accepts any white space and ignores empty entries.** Extra spaces, line breaks and empty strings, as in `['field', invalid ? 'bad' : '']`, no longer log a warning or drop classes.
