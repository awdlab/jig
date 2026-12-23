---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T14:00:00.000Z -->

**`jig-swipe-view` no longer loses a swipe that starts right after a page change.** A finger that landed before the new page was drawn was ignored; it now catches the moving pages, like during the glide.
