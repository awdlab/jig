---
'@awdlab/jig': patch
'@awdlab/jig-themes': patch
---

**The `jig-input-field` clear button works with `jig-select`.** It now empties the selection (`null`, or `[]` with `multiple`) and focuses the select; before, clicking it did nothing. It also no longer disappears because an input of a nested field, such as the select's filter, is empty.
