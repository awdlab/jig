---
'@awdlab/jig': patch
'@awdlab/jig-themes': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T01:40:00.000Z -->

**Snackbar buttons are readable and show their focus on the dark snackbar.** `text` and `link` actions (and material's outlined `secondary`) used the text color made for the page, down to 2.08:1 in nova, and the focus ring of all snackbar buttons reached only 1.28:1. Both now use the snackbar's light text color in the nova, shade and material themes, so the `color` of a `text` or `link` action no longer tints its label there.
