---
'@awdlab/jig': patch
'@awdlab/jig-themes': patch
---

<!-- author: Marc Schmidt -->
<!-- email: code@masch212.de -->
<!-- timestamp: 2026-12-05T10:19:20.000Z -->

**The `jig-input-field` clear button works with `jig-select`.**

- It empties the selection (`null`, or `[]` with `multiple`) and focuses the select; before, clicking it did nothing.
- It sits right before the select's chevron instead of at the start of the field.
- It only exists while the select has a value and is neither disabled nor readonly.
- It no longer disappears because the select's filter input is empty.
