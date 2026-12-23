---
'@awdlab/jig': patch
---

<!-- author: Janik Schumacher -->
<!-- email: 37637338+LoaderB0T@users.noreply.github.com -->
<!-- timestamp: 2026-12-23T13:34:26.000Z -->

**Editor: `format="markdown"` reads and writes the value as Markdown.** Text that only looks like Markdown, such as `- 5 °C` or `# 5`, is escaped and comes back as typed. It uses Tiptap's official extension, the new optional peer `@tiptap/markdown`; the default stays `html`.
