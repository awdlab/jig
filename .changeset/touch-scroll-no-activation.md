---
'@awdlab/jig': patch
'@awdlab/jig-themes': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T18:00:00.000Z -->

**Scrolling a page by touch no longer operates the control under the finger.** A swipe that starts on a `jig-radio`, a `jig-slider`, `jig-spin-buttons` or a `jig-mask-input` used to select, move, step or focus it; now only a tap does. The page also scrolls when the swipe starts on a slider (across its track) or a spin button. `jigRovingItem` activates on `click` instead of `pointerdown`, and `jigDrag` leaves scrolling to the browser on hosts with a `pan-x` or `pan-y` `touch-action`.
