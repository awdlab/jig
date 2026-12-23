---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T14:00:00.000Z -->

**The dialog's `autofocus` input is documented with its real default, `false`.** It never followed `modal` as the docs claimed, so existing dialogs keep their initial focus. The plain attribute form `<jig-dialog autofocus>` now works too.
