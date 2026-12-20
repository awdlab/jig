---
---

<!-- author: Janik Schumacher -->
<!-- email: janik.schumacher@serviceware.de -->
<!-- timestamp: 2026-12-20T18:00:00.000Z -->

**Test packages publish only when a package input changes.** The Publish workflow's `test-packages` job skips awesome-publish's `chore: release` push and pushes that touch no package source, docs page, demo or build tool. No published package changes.
