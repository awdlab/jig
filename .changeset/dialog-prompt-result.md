---
'@awdlab/jig': patch
---

<!-- author: Claude -->
<!-- email: noreply@anthropic.com -->
<!-- timestamp: 2026-12-27T12:00:00.000Z -->

**`promptResult` of `jig-dialog` now emits once per prompt.** A dialog that is not a prompt no longer emits it when it closes, and a resolved prompt is no longer followed by a `null` result.
