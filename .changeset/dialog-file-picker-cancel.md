---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T12:00:00.000Z -->

**Dialog stays open when a file picker inside it is cancelled.** The bubbling `cancel` event of an `<input type="file">` is no longer mistaken for the dialog's own.
