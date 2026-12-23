---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T02:10:11.000Z -->

**Editor: `loadFailed` reports when Tiptap could not be loaded.** The new output emits the error, so an app can show a message in place of the empty editor. The error is logged instead of surfacing as an unhandled rejection.
