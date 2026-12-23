---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T00:25:57.000Z -->

**`jigTooltip` no longer hides the control it sits on.** The editor's `pt.tool` reaches the toolbar buttons, and a `jig-input-field` finds an input that carries a tooltip, so its label, invalid state and clear button work.
