---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-26T22:23:02.000Z -->

**Popover: `closeOnFocusLeave` closes it when the focus moves out of it.** The focus stays where the user moved it. The anchor and popovers or menus opened from inside count as part of the popover. The popups of `jig-calendar` and `jig-recurrence-input` now use it, so they no longer cover the next field after Tab.
