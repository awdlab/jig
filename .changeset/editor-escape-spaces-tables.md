---
'@awdlab/jig': patch
'@awdlab/jig-playwright': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T01:56:08.000Z -->

**Editor: Escape closes the surrounding dialog, and spaces and table cells are kept.** Escape in the text no longer gets swallowed. Spaces that HTML would collapse are written into the value as `&nbsp;`, so they survive loading it again. A pasted or loaded table becomes one line per row with ` | ` between the cells.
