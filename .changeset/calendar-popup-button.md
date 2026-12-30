---
'@awdlab/jig': patch
'@awdlab/jig-themes': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-30T00:00:00.000Z -->

**The calendar tells screen readers about its popup.** The calendar icon now sits in a named button, which is a tab stop after the input, and says whether the popup is open. The popup is a dialog with a name. `Alt+ArrowDown` opens it from the field, and `Enter` no longer opens it while the calendar is readonly. Custom languages can translate the new key `calendar.selectDate`.
