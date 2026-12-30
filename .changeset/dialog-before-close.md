---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-30T11:15:25.000Z -->

**Dialog: refuse or delay a close with `beforeClose`.** The function is asked before Escape, the close button or a click outside closes the dialog. Return `false` to keep it open, or a promise to ask "Discard changes?" first. A dialog with it always opens as a modal. It also works with `createDialog`.
