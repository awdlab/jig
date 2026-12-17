<div align="center">

<img src="https://raw.githubusercontent.com/awdlab/jig/main/apps/docs/public/img/logo-mark.png" alt="" width="88" />

# @awdlab/jig-editor-themes

**Theme parts for [@awdlab/jig-editor](https://www.npmjs.com/package/@awdlab/jig-editor).**

[![Editor docs](https://img.shields.io/badge/Editor%20docs-jig.awdlab.dev-8514f5?style=for-the-badge)](https://jig.awdlab.dev/complex-controls/editor)

</div>

Framework-free styles for the editor, for the Nova, Shade, Material and base themes of
[@awdlab/jig-themes](https://www.npmjs.com/package/@awdlab/jig-themes). Importing the package also
registers the editor's scope on `ThemeTemplate`, so `pt` pass-through stays typed.

```bash
pnpm add @awdlab/jig-themes @awdlab/jig-editor-themes
```

```ts
import { withEditor } from '@awdlab/jig-editor-themes';
import { nova } from '@awdlab/jig-themes/nova';

provideJigControls({ theme: { preset: withEditor(nova) } });
```

For a custom theme, pass the parts it should use: `withEditor(myTheme, editorNovaParts)`.
