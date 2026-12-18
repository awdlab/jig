`jig-editor` is a rich text editor built on [Tiptap](https://tiptap.dev). It has a toolbar,
keeps its value as an HTML string and behaves like any other jig control: labels, forms,
validation, `readonly` and `disabled` all work as usual. Tiptap loads on first use; until it
arrives the editor shows its toolbar and an empty content area.

### Basic Usage

Bind `value` like any other jig control. Headings, bold, italic, underline, strikethrough,
inline code, lists, quotes, code blocks, dividers and links are included; pick and order them
with `tools`, see [Toolbar](/components/editor/toolbar).

{{ demo: Demo_Editor_Base }}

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
sanitising it; Angular's `[innerHTML]` does that for you.

{{ demo: Demo_Editor_Forms }}

### Read-only and disabled

`readonly` keeps the content selectable, `disabled` takes the editor out of the tab order.

{{ demo: Demo_Editor_States }}

### Beyond the toolbar

`instance` is the Tiptap `Editor` once it has loaded. Use it for content the toolbar can't
produce, for example inserting a signature. Changes made through `instance` flow back into
`value` like any other edit.

{{ demo: Demo_Editor_Instance }}
