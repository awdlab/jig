---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-22T12:00:00.000Z -->

**Typed text reaches the form within the event.** `jigInput` (inputs and textareas), `jig-mask-input` and `jig-otp` copied what was typed into `value`, and so into a bound signal-forms field, one frame later. A save by shortcut or button right after typing could miss the last characters. They now set `value` during the DOM event, as do the controls built on them (`jig-time-input`, `jig-calendar`, `jig-tag-input`, `jig-edit-inplace` and others). `valueChange` therefore fires once per `input` event instead of once per frame. `jigNumberInput` still commits on blur and Enter.
