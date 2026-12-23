---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T13:30:00.000Z -->

**App-wide default for the dialog's `fullscreen`.** `provideJigControls({ defaults: { dialog: { fullscreen: false } } })` keeps dialogs floating on phones without setting `[fullscreen]` on each one. The default stays `'auto'`, and a single dialog can still override it.
