---
'@awdlab/jig': patch
---

<!-- author: Claude -->
<!-- email: noreply@anthropic.com -->
<!-- timestamp: 2026-12-27T06:20:00.000Z -->

**`selectOnHover` no longer counts as a click.** `jig-list-box` and `jig-dropdown-list` emit `itemClicked` only for a click or `Enter`, so a dropdown list with `selectOnHover` stays open while the pointer moves over it.
