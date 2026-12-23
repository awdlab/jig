---
'@awdlab/jig': patch
'@awdlab/jig-themes': patch
'@awdlab/jig-playwright': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T12:00:00.000Z -->

**Menu items can be checked or current.** A `MenuItem` takes `checked` and `type: 'radio' | 'checkbox'`: it is announced as `menuitemradio` or `menuitemcheckbox` with `aria-checked`, and shows a check mark (`iconChecked` replaces it). An item whose `route` is the current page gets `aria-current="page"` and bold text. Custom icon registries passed to `withCustomIcons()` need the new `menu-checked` key.
