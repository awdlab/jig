---
'@awdlab/jig': patch
'@awdlab/jig-themes': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T13:00:00.000Z -->

**nova's focus ring is a solid 2px line in the text color.** The translucent ring reached only 1.15:1 to 2.85:1 against the page. Every nova control now gets a near-black ring on light and a near-white ring on dark; the rating shows one ring around all symbols instead of one per symbol. Input fields keep their colored border and soft ring. For custom themes built on nova: `controlRing` now returns the whole outline value and takes no color.
