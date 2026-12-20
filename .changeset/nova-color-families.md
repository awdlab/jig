---
'@awdlab/jig': patch
'@awdlab/jig-themes': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-20T18:35:00.000Z -->

**`novaColorValues` recolors any nova color family.** Pass an options object — `novaColorValues({ primary, secondary, accent, error, warning, info, success, surface }, isDark)` — with a base hex per family; omitted families keep their built-in color. Each family gets its own ramp, `-contrast` and tonal `-on-` refs. A custom `error` also drives the `invalid` tokens. The positional `novaColorValues(primaryHex, isDark, surfaceHex)` form still works.
