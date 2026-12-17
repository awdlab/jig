<div align="center">

<img src="https://raw.githubusercontent.com/awdlab/jig/main/apps/docs/public/img/logo-mark.png" alt="" width="88" />

# @awdlab/jig-editor

**A themeable rich text editor for Angular, built on [Tiptap](https://tiptap.dev) and
[@awdlab/jig](https://www.npmjs.com/package/@awdlab/jig).**

[![Main package](https://img.shields.io/badge/Main%20package-%40awdlab%2Fjig-e90464?style=for-the-badge)](https://www.npmjs.com/package/@awdlab/jig)
[![Editor docs](https://img.shields.io/badge/Editor%20docs-jig.awdlab.dev-8514f5?style=for-the-badge)](https://jig.awdlab.dev/complex-controls/editor)

</div>

`jig-editor` is a form control with a toolbar. Its value is an HTML string, it works with signal
forms, reactive forms and `[(value)]`, and the toolbar and content follow the jig theme. Tiptap
loads on first use, so apps without an editor don't ship it.

## Install

```bash
pnpm add @awdlab/jig @awdlab/jig-themes @awdlab/jig-editor @awdlab/jig-editor-themes
pnpm add @tiptap/core @tiptap/pm @tiptap/starter-kit @tiptap/extensions
```

```ts
import { withEditor } from '@awdlab/jig-editor-themes';
import { nova } from '@awdlab/jig-themes/nova';

provideJigControls({ theme: { preset: withEditor(nova) } });
```

```html
<jig-editor label="Notes" placeholder="Write something…" [(value)]="html" />
```

Tiptap's core and the extensions used here are MIT licensed. The editor does not use Tiptap's paid
Pro extensions or cloud services.
