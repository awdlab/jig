---
---

<!-- author: Claude -->
<!-- email: noreply@anthropic.com -->
<!-- timestamp: 2026-12-27T05:10:00.000Z -->

**CI now checks the public API.** `pnpm check:api` enforces the naming rules, the parts of each control and that every input and output has a test, and `tools/public-api.txt` makes each API change visible in the diff. No published package changes.
