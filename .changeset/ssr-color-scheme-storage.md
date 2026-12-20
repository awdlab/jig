---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-20T17:40:00.000Z -->

**`withAutoColorScheme()` renders dark mode on the server.** `ColorSchemeService` now reads its storage during SSR and puts the `dark` class on `<html>` when the stored preference is `'dark'`, so a cookie-backed storage gives flash-free dark mode without the inline `colorSchemeInitScript()` — useful under a CSP that forbids inline scripts. The built-in `localStorage` / `sessionStorage` storages still read nothing on the server, so their behaviour is unchanged.
