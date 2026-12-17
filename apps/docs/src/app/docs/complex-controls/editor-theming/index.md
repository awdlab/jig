The editor is styled by jig's theme system, like every jig control. Its styles
live in `@awdlab/jig-editor-themes`, a framework-free package with editor parts
for the Nova, Shade and Material themes.

### Adding the editor to a theme

`withEditor(theme)` returns the theme with the editor parts added. It recognises
the built-in themes by name; for your own theme, pass the parts to add:

```ts
import { withEditor, editorNovaParts } from '@awdlab/jig-editor-themes';

provideJigControls({ theme: { preset: withEditor(nova) } });
provideJigControls({ theme: { preset: withEditor(myTheme, editorNovaParts) } });
```

Parts with the same scope as an existing part replace it, so you can also pass
parts of your own built with `createThemePart` and the editor template from
`@awdlab/jig-editor-themes/templates`.

### What is themed

- **The frame** takes the theme's border, radius and focus ring. An invalid
  control gets the error colour and a read-only one a quiet, flat surface.
- **The toolbar** is built from `jig-toolbar` and `jigButton`; the active tool is
  tinted with the theme's accent colour.
- **The content** is typeset with the theme's font and colours: headings, lists,
  quotes, inline code, code blocks, dividers and links.
- **The footer**, when a `templateFooter` is set, is a quiet bar below the
  content with the theme's small, muted text.

### Sizes

The base part exposes the content height as a custom property you can set on
`jig-editor` or any ancestor:

| Property                  | Default | Meaning                                                      |
| ------------------------- | ------- | ------------------------------------------------------------ |
| `--jig-editor-min-height` | `8rem`  | Smallest height of the content area; it grows with the text. |

Give the editor a fixed `height` to make the content area scroll instead.

### Styling the content

The editable area is a plain `contenteditable` element, so anything Tiptap
renders is ordinary HTML you can target with `pt` or CSS. The placeholder is the
`data-placeholder` attribute of the empty first block.

### Internationalization

The toolbar's names and the link form's labels follow the active jig language,
in English and German. They live in jig's `I18n` service under the `editor` key;
the editor page's i18n tab lists every key. Add a language or change single
strings through `translationNamespaces`, as described in
[Internationalization](/complex-controls/planner-internationalization).
