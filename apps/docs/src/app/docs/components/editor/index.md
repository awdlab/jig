`jig-editor` is a rich text editor built on [Tiptap](https://tiptap.dev). It has a toolbar,
keeps its value as an HTML or Markdown string and behaves like any other jig control: labels, forms,
validation, `readonly` and `disabled` all work as usual.

### Basic Usage

Bind `value` like any other jig control. Without `tools` the toolbar offers every built-in
tool.

{{ demo: Demo_Editor_Base }}

### Setup

The editor wraps Tiptap, and its styles are not part of a theme's main import. Tiptap and the
Tabler icons are optional peer dependencies, so you choose their versions and apps without an
editor never install them; the editor imports Tiptap lazily, the first time one renders. The
editor uses only MIT licensed Tiptap packages, none of its paid Pro extensions or cloud
services.

```bash
pnpm add @tiptap/core @tiptap/extensions @tiptap/pm @tiptap/starter-kit @iconify/icons-tabler
```

For [Markdown values](#markdown), add `@tiptap/markdown` as well.

Add the styles to your theme with `with`; each built-in theme has its own list,
`novaEditor`, `shadeEditor` or `materialEditor`. With several add-on controls, add them in
one call: `nova.with(novaPlanner, novaEditor, novaChart)`.

```ts
import { provideJigControls } from '@awdlab/jig/api/ng';
import { nova } from '@awdlab/jig/themes/nova';
import { novaEditor } from '@awdlab/jig/themes/nova/editor';

export const appConfig: ApplicationConfig = {
  providers: [provideJigControls({ theme: { preset: nova.with(novaEditor) } })],
};
```

### Choosing tools

The toolbar is data: `tools` is an ordered list of tool names, and `'|'` draws a separator.
Leave it out for the full set, `DEFAULT_EDITOR_TOOLS`, or pass an empty list to hide the
toolbar.

{{ demo: Demo_Editor_Tools }}

| Tool                               | Does                                      | Shortcut                     |
| ---------------------------------- | ----------------------------------------- | ---------------------------- |
| `undo`, `redo`                     | Steps through the history.                | `Ctrl` + `Z` / `Y`           |
| `heading1`, `heading2`, `heading3` | Turns the block into a heading.           | `Ctrl` + `Alt` + `1` to `3`  |
| `bold`, `italic`, `underline`      | Marks the selection.                      | `Ctrl` + `B` / `I` / `U`     |
| `strike`                           | Strikes the selection through.            | `Ctrl` + `Shift` + `S`       |
| `code`                             | Marks the selection as inline code.       | `Ctrl` + `E`                 |
| `bulletList`, `orderedList`        | Wraps the block in a list.                | `Ctrl` + `Shift` + `8` / `7` |
| `blockquote`                       | Wraps the block in a quote.               | `Ctrl` + `Shift` + `B`       |
| `codeBlock`                        | Turns the block into a code block.        | `Ctrl` + `Alt` + `C`         |
| `horizontalRule`                   | Inserts a divider.                        | -                            |
| `link`                             | Opens an address field for the selection. | -                            |

Markdown shortcuts work too: typing `## ` starts a heading, `- ` a list and `> ` a quote. Set
`[markdownShortcuts]="false"` to keep such text as typed, for example in a form for product codes. The
link tool opens a popover under its button; on an existing link it opens with the address
filled in. Tools that can't run right now, such as `undo` with an empty history, are disabled.

### Features

`tools` also decides what the document can hold: every tool enables its formatting, and
anything without a tool is stripped from pasted and loaded content. `features` adds
formatting on top, reachable through shortcuts, markdown and paste but without a button.
Paragraphs, line breaks and the history are always on. Changing either list rebuilds the
editor with its current content.

Tables are not supported: a pasted or loaded table becomes one line per row, with `|` between
the cells.

{{ demo: Demo_Editor_Features }}

### Markdown

Set `format="markdown"` to read and write `value` as Markdown instead of HTML. It needs one more
package, Tiptap's official Markdown extension:

```bash
pnpm add @tiptap/markdown
```

{{ demo: Demo_Editor_Markdown }}

Text that only looks like Markdown stays text: a typed `- 5 °C` or `*62*` is escaped in the value
and comes back as it was typed. As with HTML, formatting without a tool or feature is
stripped, and tables become one line per row. A few details to know:

- Underline and some line breaks have no Markdown syntax and are written as `<u>` and `<br>`.
- Task lists load as lists with `[x]` as text, images as their alternative text.
- Bare addresses load as text; `[text](https://…)` and `<https://…>` load as links.
- Bold, italic or struck text that ends in punctuation in the middle of a word loses the
  formatting of the punctuation: Markdown can't express it.

`format` is independent of `markdownShortcuts`, which is about typing.

### Indenting lists

Tab and Shift + Tab move the focus out of the editor, also inside a list. Set `captureTab` to
let them indent and outdent list items instead.

```html
<jig-editor captureTab [(value)]="html" />
```

### Overflow

`toolbarOverflow` passes through to the toolbar. `'wrap'`, the default, adds rows when the
tools don't fit; `'popover'` keeps one row and collapses the rest behind a `…` button.

{{ demo: Demo_Editor_Overflow }}

### Custom toolbar

An `<ng-template #toolbar>` replaces the built-in toolbar. Its context is the state of every
tool in `tools`, in order: name, icon, whether it is active or enabled, and `run()`. The
template only renders; the editor keeps the state current. `run($event)` on the `link` tool
opens the link popover at the clicked button; without the event it opens at the text
selection.

{{ demo: Demo_Editor_CustomToolbar }}

### Moving the toolbar

`jig-editor-toolbar` renders an editor's toolbar wherever it sits, for example in a page
header, and the editor drops it from above the document. It moves whichever toolbar the
editor has, built-in or custom, and the link popover follows the button wherever it is.

{{ demo: Demo_Editor_DetachedToolbar }}

### Footer

A footer below the document is a template: an `<ng-template #footer>` child or the
`templateFooter` input. Its context is the Tiptap editor plus `words` and `characters`, and it
updates on every change, so a save state or the current block's shortcut is a few lines.

{{ demo: Demo_Editor_Footer }}

Pass the template through `templateFooter` to share it between editors, e.g. a character
limit:

{{ demo: Demo_Editor_FooterLimit }}

### Forms

The editor works with signal forms, reactive forms and `ngModel`. An empty document is `''`,
never `<p></p>`, so `Validators.required` does what you expect. Render the HTML only after
sanitising it; Angular's `[innerHTML]` does that for you. Spaces that HTML would collapse, such as
two in a row, are written as `&nbsp;`.

{{ demo: Demo_Editor_Forms }}

### Read-only and disabled

`readonly` keeps the content selectable, `disabled` takes the editor out of the tab order.

{{ demo: Demo_Editor_States }}

### When Tiptap can't be loaded

Tiptap loads when the first editor renders. If that fails, for example without a connection or
in an old tab after a deployment, the editor stays empty and `loadFailed` emits the error. Use
it to tell people that their text is still there and to offer reloading the page.

```html
<jig-editor [(value)]="html" (loadFailed)="failed.set(true)" />
@if (failed()) {
<p role="alert">The editor could not be loaded. Your text is safe; please reload the page.</p>
}
```

### Beyond the toolbar

`instance` is the Tiptap `Editor` once it has loaded. Use it for content the toolbar can't
produce, for example inserting a signature. Changes made through `instance` flow back into
`value` like any other edit.

{{ demo: Demo_Editor_Instance }}
