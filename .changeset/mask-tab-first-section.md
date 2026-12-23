---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T02:00:00.000Z -->

**Tab into a mask always starts at the first section.** `jig-mask-input`, and with it `jig-time-input` and the `jig-calendar` input, kept the section used last, so typing a full time after coming back changed only the minutes. Keyboard focus now starts at the first section every time. A click still activates the clicked section, and switching windows keeps the current one.
