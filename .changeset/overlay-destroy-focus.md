---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-26T22:23:02.000Z -->

**Dialog, popover: the focus returns to the opener when an open one is destroyed.** Before, it was lost when an `@if` removed the dialog, or on `close()` of `createDialog`.
