---
'@awdlab/jig': patch
'@awdlab/jig-themes': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T14:00:00.000Z -->

**A button with `jigButtonLoading` shows a spinner.** The input set `aria-busy` and a class, but no theme had a style for it, so the button looked unchanged. The spinner now takes the place of the label in every theme, the button keeps its width, and screen readers still get the label.
