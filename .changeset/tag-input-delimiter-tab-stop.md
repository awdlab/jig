---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T02:20:00.000Z -->

**`jig-tag-input` splits delimiters however the text arrives, and its row is no extra tab stop in Firefox.** Text from soft keyboards, dictation or a drop is split like typed text, after any IME composition has ended. An overflowing row of removable tags no longer adds an unnamed tab stop, and `jigScrollShadow` no longer keeps the start or top shadow for a leftover fraction of a pixel.
