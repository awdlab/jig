---
'@awdlab/jig': patch
'@awdlab/jig-themes': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-26T22:16:23.000Z -->

**Accordion headers, tabs, menu items and more use the font of the page without a CSS reset.** Their native buttons fell back to the browser's default, such as Arial 13px. The same applies to stepper steps, breadcrumb items, calendar days and the inplace display. Apps with a reset that sets `font: inherit` on buttons see no change.
