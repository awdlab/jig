---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T02:10:00.000Z -->

**Actions can have a more specific accessible name.** `JigActionButtonConfig` gains an optional `ariaLabel` for snackbar and dialog actions, e.g. `{ label: 'Undo', ariaLabel: 'Undo removing Apple' }`. Without it, the label stays the name.
