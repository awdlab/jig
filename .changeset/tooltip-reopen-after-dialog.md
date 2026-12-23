---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T02:33:21.000Z -->

**`jigTooltip` opens again in WebKit after a modal dialog hid it.** A dialog that opened and closed within the tooltip's hide delay left the tooltip closed when the focus returned to its anchor.
