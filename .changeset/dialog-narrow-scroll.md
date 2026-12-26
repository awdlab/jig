---
'@awdlab/jig': patch
'@awdlab/jig-themes': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-26T22:18:23.000Z -->

**Dialogs keep their buttons on narrow screens and only scroll their content.** With a large font size the footer buttons now wrap and a long title breaks, so the cancel and close buttons stay on the screen; the title of a drawer does the same. Absolutely positioned elements in long content, such as visually hidden text, no longer make the whole dialog scroll into an empty area. They are now positioned relative to the content of the dialog instead of the dialog.
