---
'@awdlab/jig': patch
'@awdlab/jig-themes': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T12:10:00.000Z -->

**Dialog applies `size.height`.** `[size]="{ height: '500px' }"` was ignored; it now sets the height of the dialog like the other `size` values. In a dialog taller than its content, the footer now sits at the bottom edge.
