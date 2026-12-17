The toolbar is data: `tools` is an ordered list of tool names, and `'|'` draws a
separator. Leave it out for the full set, `DEFAULT_EDITOR_TOOLS`, or pass an
empty list to hide the toolbar for a plain, keyboard-driven editor.

{{ demo: Demo_Editor_Tools }}

### Built-in tools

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

Every shortcut works with or without the toolbar. Markdown shortcuts work too:
typing `## ` starts a heading, `- ` a list and `> ` a quote.

### The link form

The link tool opens a small form under the toolbar. `Enter` applies the address,
`Escape` closes the form and the remove button strips the link. On an existing
link the form opens with its address filled in.

### Button state

Tools report their state: a pressed tool carries `aria-pressed="true"` and tools
that can't run right now, such as `undo` with an empty history, are disabled. The
toolbar updates on every selection change, so it always matches the caret.

### Beyond the toolbar

`instance` is the Tiptap `Editor` once it has loaded. Use it for content the
toolbar can't produce, for example inserting a signature:

{{ demo: Demo_Editor_Instance }}

```ts
protected readonly editor = viewChild.required(JigEditor);

insertSignature() {
  this.editor().instance()?.chain().focus('end').insertContent('<p>Best, Sam</p>').run();
}
```

Content changes made through `instance` flow back into `value` like any other
edit.
