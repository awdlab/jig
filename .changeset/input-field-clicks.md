---
'@awdlab/jig': patch
'@awdlab/jig-themes': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T01:45:00.000Z -->

**`jig-input-field` no longer presses buttons inside it.** A click on a button, link, input or editable text in the field is left to that element, so removing a tag removes one tag and a click into an editor only places the cursor. A click on the empty area moves the focus. Content that isn't a jig control, such as a custom `role="button"`, is now focused by it instead of clicked. A `jig-editor` in a field is now its control: the label names and focuses the text, and the field shows its invalid state and required marker.

With `labelKind` `in` or `floatIn`, scrolled textarea text no longer runs through the label. The field also keeps its size in apps without a global `border-box` reset.
