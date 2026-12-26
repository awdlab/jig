---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-26T22:23:02.000Z -->

**Snackbar, toast: the ref returned by `show()` has a `closed` promise.** It resolves when the message is gone, with the reason: `timeout`, `dismiss`, `action` or `hide`.
