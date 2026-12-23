---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T01:45:00.000Z -->

**Snackbar keys follow the order on the screen, and snackbars and toasts work in unit tests.** `ArrowUp`/`ArrowDown` move to the snackbar above/below, and `Home`/`End` to the top/bottom one. Injecting a snackbar or toast creator without a bootstrapped application no longer throws an uncaught error; the host is attached to `document.body` instead.
