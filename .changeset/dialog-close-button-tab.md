---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T13:00:00.000Z -->

**Keyboard users can close a dialog with `closeBy="none"`.** Escape does not close such a dialog, so its close button is now part of the tab order. In Firefox it therefore also gets the initial focus, as it already did in Chromium and WebKit; an `autofocus` element still wins.
