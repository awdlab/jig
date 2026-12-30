---
'@awdlab/jig': patch
'@awdlab/jig-themes': patch
---

<!-- author: Claude -->
<!-- email: noreply@anthropic.com -->
<!-- timestamp: 2026-12-30T12:00:00.000Z -->

**Drawers can stay at their edge on phones and follow the height of their content.** New `fullscreen` input on `jig-drawer`: `'auto'` (default, as before) fills the screen on compact viewports, `true` always, `false` never. Change the default for all drawers with `provideJigControls({ defaults: { drawer: { fullscreen: false } } })`. With `size="auto"`, a drawer at the top or bottom is as high as its content, up to 90% of the viewport.
