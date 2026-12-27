---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-27T02:40:00.000Z -->

**Tooltips no longer leave a listener on the document.** `domEventHandler` now removes its listener when its component is destroyed. Before, every destroyed tooltip kept a `keydown` listener on the document.
