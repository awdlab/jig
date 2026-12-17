The toolbar is data: `tools` is an ordered list of tool names, and `'|'` draws a
separator. Leave it out for the full set, `DEFAULT_EDITOR_TOOLS`, or pass an
empty list to hide the toolbar; add `features` to keep formatting through the
keyboard.

{{ demo: Demo_Editor_Tools }}

### Features

`tools` also decides what the document can hold: every tool enables its
formatting, and anything without a tool is stripped from pasted and loaded
content. `features` adds formatting on top, reachable through shortcuts,
markdown and paste but without a button. A button without its feature is not
possible, so the toolbar never offers something the document would drop.

{{ demo: Demo_Editor_Features }}

Paragraphs, line breaks and the history are always on, so `undo` and `redo` are
the only tools that add no feature. Changing either list rebuilds the editor
with its current content.

### Overflow

`toolbarOverflow` passes through to the toolbar. `'wrap'`, the default, adds
rows when the tools don't fit; `'popover'` keeps one row and collapses the rest
behind a `…` button.

{{ demo: Demo_Editor_Overflow }}

### Custom toolbar

An `<ng-template #toolbar>` replaces the built-in toolbar. Its context is the
state of every tool in `tools`, in order: name, icon, whether it is active or
enabled, and `run()`. The template only renders; the editor keeps the state
current. `editor` in the context is the Tiptap instance for anything else.

{{ demo: Demo_Editor_CustomToolbar }}

`run($event)` on the `link` tool opens the link popover at the clicked button;
without the event it opens at the text selection.

### Moving the toolbar

`jig-editor-toolbar` renders an editor's toolbar wherever it sits, for example
in a page header, and the editor drops it from above the document. It moves
whichever toolbar the editor has, built-in or custom, and the link popover
follows the button wherever it is.

{{ demo: Demo_Editor_DetachedToolbar }}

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

Every shortcut works with or without a button, as long as its feature is on. Markdown shortcuts work too:
typing `## ` starts a heading, `- ` a list and `> ` a quote.

### The link popover

The link tool opens a popover under its button. `Enter` applies the address,
`Escape` or a click outside closes it and the remove button strips the link. On an existing
link the form opens with its address filled in.

### Button state

Tools report their state: a pressed tool carries `aria-pressed="true"` and tools
that can't run right now, such as `undo` with an empty history, are disabled. The
toolbar updates on every selection change, so it always matches the caret.

### Beyond the toolbar

`instance` is the Tiptap `Editor` once it has loaded. Use it for content the
toolbar can't produce, for example inserting a signature:

{{ demo: Demo_Editor_Instance }}

Content changes made through `instance` flow back into `value` like any other
edit.
