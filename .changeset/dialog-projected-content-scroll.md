---
'@awdlab/jig': patch
'@awdlab/jig-themes': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T12:20:00.000Z -->

**Dialog keeps its header and footer in place for directly projected content.** Content placed straight inside `<jig-dialog>` now sits in the same scrolling content box as `<ng-template #content>`. Loose elements inside it follow normal document flow instead of being stacked as flex items of the dialog.
