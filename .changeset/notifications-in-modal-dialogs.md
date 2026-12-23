---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T02:40:00.000Z -->

**Snackbars and toasts shown while a modal dialog is open are usable.** They were visible but inert, and a click on one closed the dialog. `Escape` on a focused, closable snackbar or toast closes only that one. A notification that was already there when the dialog opened stays behind it.
