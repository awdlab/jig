The editor is styled by jig's theme system, like every jig control. Its styles
live next to each built-in theme's other parts, in
`@awdlab/jig/themes/nova/editor`, `.../shade/editor` and `.../material/editor`.

### Adding the editor to a theme

`theme.with(...)` returns the theme with the editor parts added; a part replaces the
theme's part of the same scope. Each built-in theme ships its list; add your own parts after it to change the
look:

```ts
import { novaEditor } from '@awdlab/jig/themes/nova/editor';

provideJigControls({ theme: { preset: nova.with(novaEditor) } });
provideJigControls({ theme: { preset: nova.with(novaEditor, myEditorStyles) } });
```

Build your own parts with `createThemePart` and the editor template from
`@awdlab/jig/themes/templates/editor`.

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

The toolbar's names and the link popover's labels follow the active jig language,
in English and German. They are part of jig's built-in translations under the
`editor` key; the editor page's i18n tab lists every key. A language added
through `customTranslations` includes them, as described in
[i18n](/guides/i18n).
