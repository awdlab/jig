---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-26T22:45:00.000Z -->

**Scroller: a virtual list that was hidden shows the right items when it comes back.** Browsers reset the scroll offset of a hidden element without an event, so the list could show rows from its old position. `jigScrollAmount` now reads the offset again when its container is resized.
