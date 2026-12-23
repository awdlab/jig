---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T13:27:07.000Z -->

**Tabs keep an initial `activeTab`.** `jig-tabs` no longer resets an `activeTab` set from the start to the first tab, so reloads and deep links with router tabs stay on their tab. The first tab is only selected when no tab has the given id.
