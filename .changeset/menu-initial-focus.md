---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T00:29:39.000Z -->

**Popover menus focus their first enabled item.** Opening a `jig-menu` whose first entry is a separator or disabled left the focus on the trigger, so the arrow keys did nothing. Submenus opened with the keyboard follow the same rule.
