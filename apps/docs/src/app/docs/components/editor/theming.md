The editor is styled by jig's theme system, like every jig control. Its parts live in
`@awdlab/jig/themes/nova/editor`, `.../shade/editor` and `.../material/editor`; the
[Setup](/components/editor#setup) section adds them to your theme.

### Your own parts

Add parts after the theme's list to change the look; a part replaces the theme's part of the
same scope:

```ts
provideJigControls({ theme: { preset: nova.with(novaEditor, myEditorStyles) } });
```

Build them with `createThemePart` and the editor template from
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
