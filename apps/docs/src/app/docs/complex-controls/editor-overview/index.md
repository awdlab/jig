`@awdlab/jig/editor` is a rich text editor for Angular, built on
[Tiptap](https://tiptap.dev) and styled by jig. It has a toolbar, keeps its value
as an HTML string and behaves like any other jig control: labels, forms,
validation, `readonly` and `disabled` all work as usual.

{{ demo: Demo_Editor_Base }}

### Installation

The editor ships with `@awdlab/jig` as `@awdlab/jig/editor`; its styles come from
`@awdlab/jig/themes/<theme>/editor`. Tiptap and the Tabler icons are optional peer dependencies,
so you choose their versions and apps without an editor never install them.

```bash
pnpm add @tiptap/core @tiptap/extensions @tiptap/pm @tiptap/starter-kit @iconify/icons-tabler
```

Tiptap's core and the extensions the editor uses are MIT licensed. The editor
uses none of Tiptap's paid Pro extensions or cloud services.

### Setup

The editor styles are not part of a theme's main import, so apps without a editor
don't load them. Add them to your theme with `with`; each built-in theme has its
own list, `novaEditor`, `shadeEditor` or `materialEditor`:

```ts
import { provideJigControls } from '@awdlab/jig/api/ng';
import { nova } from '@awdlab/jig/themes/nova';
import { novaEditor } from '@awdlab/jig/themes/nova/editor';

export const appConfig: ApplicationConfig = {
  providers: [provideJigControls({ theme: { preset: nova.with(novaEditor) } })],
};
```

When you use several complex controls, add them in one call:
`nova.with(novaPlanner, novaEditor, novaChart)`.

### Usage

```ts
import { JigEditor } from '@awdlab/jig/editor';

@Component({
  imports: [JigEditor],
  template: `<jig-editor label="Notes" placeholder="Write something…" [(value)]="html" />`,
})
export class Notes {
  html = signal('<p>Hello</p>');
}
```

### Concepts

- **The value is HTML.** An empty document is `''`, never `<p></p>`, so
  `Validators.required` does what you expect. Render the HTML only after
  sanitising it; Angular's `[innerHTML]` does that for you.
- **The toolbar is a list of tools.** Pick and order them with `tools`, see
  [Editor Toolbar](/complex-controls/editor-toolbar).
- **Tiptap loads lazily.** The first editor on a page imports Tiptap; until it
  arrives the editor shows its toolbar and an empty content area.
- **Tiptap stays reachable.** `instance` is the Tiptap `Editor`, so anything the
  toolbar doesn't cover is one command away.
- **Themed like a control.** The look follows the theme and dark mode, see
  [Editor Theming](/complex-controls/editor-theming).
