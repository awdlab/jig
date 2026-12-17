`@awdlab/jig/editor` is a rich text editor for Angular, built on
[Tiptap](https://tiptap.dev) and styled by jig. It has a toolbar, keeps its value
as an HTML string and behaves like any other jig control: labels, forms,
validation, `readonly` and `disabled` all work as usual.

{{ demo: Demo_Editor_Base }}

### Installation

The editor is its own package, next to `@awdlab/jig`. Its styles come in a
separate, framework-free package, `@awdlab/jig-themes/editor`. Tiptap is a peer
dependency, so you choose its version and apps without an editor never bundle it.

```bash
pnpm add @awdlab/jig/editor @awdlab/jig-themes/editor
pnpm add @tiptap/core @tiptap/pm @tiptap/starter-kit @tiptap/extensions
```

Tiptap's core and the extensions the editor uses are MIT licensed. The editor
uses none of Tiptap's paid Pro extensions or cloud services.

### Setup

Add the editor parts to your jig theme with `withEditor`. It works with the
built-in Nova, Shade and Material themes:

```ts
import { provideJigControls } from '@awdlab/jig/api/ng';
import { withEditor } from '@awdlab/jig-themes/editor';
import { nova } from '@awdlab/jig-themes/nova';

export const appConfig: ApplicationConfig = {
  providers: [provideJigControls({ theme: { preset: withEditor(nova) } })],
};
```

When you use several complex controls, nest the helpers:
`withChart(withEditor(withPlanner(nova)))`.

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
