---
'@awdlab/jig': patch
'@awdlab/jig-themes': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-26T22:01:44.000Z -->

**Recurrence input: correct units for an interval of 1, and years in the preview.** The panel reads "Every 1 week" instead of "Every 1 weeks" (German: "Jede 1 Woche"), and the unit select follows the interval. The preview shows the year once one of its dates is not in the current year; longer dates wrap instead of widening the panel. **If you supply your own translations:** `recurrenceInput.unit` and `recurrenceInput.everyLabel` changed shape to `{ one: { hourly, daily, weekly, monthly, yearly }, other: { … } }`, where `one` is used for an interval of 1.
