---
'@awdlab/jig': patch
'@awdlab/jig-themes': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-26T21:56:56.000Z -->

**Themes built from single parts no longer bundle every base part.** Each nova, shade and material part imports only its own base part, so one part costs about 15 kB instead of 145 kB (raw). Importing `KINDS` or `COLORS` no longer adds the whole theme either.
