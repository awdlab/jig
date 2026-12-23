---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T02:04:07.000Z -->

**`jig-tag-input` can show suggestions only after typing.** The new `suggestionsMinLength` input sets how many characters open the list, and a callback is not asked before that. The default `0` keeps opening it on focus.
