`jig-editor` is a rich text editor built on [Tiptap](https://tiptap.dev). It has
a toolbar, keeps its value as an HTML string and takes its looks from the jig
theme. Tiptap is loaded on first use, so apps without an editor don't ship it.

### Basic Usage

Bind `value` like any other jig control. Headings, bold, italic, underline,
strikethrough, inline code, lists, quotes, code blocks, dividers and links are
included.

{{ demo: Demo_Editor_Base }}

### Choosing tools

`tools` lists the toolbar buttons in order; `'|'` is a separator and an empty
list hides the toolbar. The built-in set is `DEFAULT_EDITOR_TOOLS`.

{{ demo: Demo_Editor_Tools }}

### Footer

A footer below the document is a template: an `<ng-template #footer>` child or
the `templateFooter` input. Its context is the Tiptap editor plus `words` and
`characters`, and it updates on every change, so a save state or the current
block's shortcut is a few lines.

{{ demo: Demo_Editor_Footer }}

Pass the template through `templateFooter` to share it between editors, e.g. a
character limit:

{{ demo: Demo_Editor_FooterLimit }}

### Forms

The editor works with signal forms, reactive forms and `ngModel`. An empty
document is `''`, so `Validators.required` does what you expect.

{{ demo: Demo_Editor_Forms }}

### Read-only and disabled

`readonly` keeps the content selectable, `disabled` takes the editor out of the
tab order.

{{ demo: Demo_Editor_States }}

### More than the toolbar

`instance` is the Tiptap `Editor` once it has loaded, for commands the toolbar
doesn't cover.

```ts
protected readonly editor = viewChild.required(JigEditor);

insertSignature() {
  this.editor().instance()?.chain().focus().insertContent('<p>Best, Sam</p>').run();
}
```
