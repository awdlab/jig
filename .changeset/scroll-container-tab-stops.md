---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T14:00:00.000Z -->

**Overflowing tabs, boards, upload lists and editors are no extra tab stops in Firefox.** Firefox makes every scroll container a tab stop, which put unnamed stops before the active tab, the board cards, the file buttons and the editor document. Containers without focusable content, such as an empty board or a disabled editor, keep that stop because it is the only way to scroll them by keyboard.

**`jig-scroller` has a `label` input for its accessible name.** A scroller with `focusable` or `label` now also gets `role="group"`, unless the host has a role of its own.
