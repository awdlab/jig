---
'@awdlab/jig': patch
'@awdlab/jig-themes': patch
'@awdlab/jig-playwright': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T01:10:00.000Z -->

**Snackbar action labels stay on one line.** When the text and the actions do not fit beside each other, the actions move below the text instead of wrapping their labels out of the buttons. `JigSnackbarHarness` gains an `actions` locator.
