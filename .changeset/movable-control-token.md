---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T01:08:58.000Z -->

**`jigMovable` no longer hides the control it sits on.** Surrounding controls such as `jig-input-field` find a control that is also movable, and `unstyled` on a `jig-dialog` or on a `jigMovable` element with a drag handle no longer throws an `InvalidCharacterError`.
