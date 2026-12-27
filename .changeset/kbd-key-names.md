---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-26T22:30:00.000Z -->

**Kbd: `keyNames` shows key names instead of Mac glyphs on Windows and Linux.** `mod+shift+a` reads `Ctrl Shift A`, or `Strg Umschalt A` in German; macOS keeps the glyphs. It is off by default. `defaults.kbd.keyNames` in the config turns it on for the whole app, including action buttons and the command palette. Custom translations need the new `kbd` section.
