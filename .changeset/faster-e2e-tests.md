---
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-27T00:15:00.000Z -->

**Faster e2e tests.** Playwright runs against a static build of the test wrapper instead of the dev server, CI reuses the browser context between tests and records traces only on retries, and the component loader polls more tightly. No published package changes.
