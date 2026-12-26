---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-26T22:23:02.000Z -->

**Snackbar, toast: closing one with the keyboard no longer drops the focus to the page body.** The focus returns to the element that had it last. When that element is gone, the first focusable element near it gets the focus.
