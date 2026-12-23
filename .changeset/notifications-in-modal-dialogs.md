---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T02:40:00.000Z -->

**Snackbars and toasts stay usable while a modal dialog is open.** Their region moves into the topmost modal `jig-dialog` and back when it closes. Before, they were visible but inert, and a click on one closed the dialog. `Escape` on a focused, closable snackbar or toast no longer closes the dialog behind it.
