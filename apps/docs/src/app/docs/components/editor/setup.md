The editor ships with `@awdlab/jig` as `@awdlab/jig/editor`. It wraps
[Tiptap](https://tiptap.dev), and its styles are not part of a theme's main import.

### Peer dependencies

Tiptap and the Tabler icons are optional peer dependencies, so you choose their versions and
apps without an editor never install them. The editor imports Tiptap lazily, the first time
one renders.

```bash
pnpm add @tiptap/core @tiptap/extensions @tiptap/pm @tiptap/starter-kit @iconify/icons-tabler
```

Tiptap's core and the extensions the editor uses are MIT licensed. The editor
uses none of Tiptap's paid Pro extensions or cloud services.

### Theme parts

Apps without an editor don't load its styles. Add them to your theme with `with`; each built-in theme has its
own list, `novaEditor`, `shadeEditor` or `materialEditor`:

```ts
import { provideJigControls } from '@awdlab/jig/api/ng';
import { nova } from '@awdlab/jig/themes/nova';
import { novaEditor } from '@awdlab/jig/themes/nova/editor';

export const appConfig: ApplicationConfig = {
  providers: [provideJigControls({ theme: { preset: nova.with(novaEditor) } })],
};
```

With several add-on controls, add them in one call:
`nova.with(novaPlanner, novaEditor, novaChart)`.

### Usage

Import `JigEditor` from `@awdlab/jig/editor` and use it like any other control; the
[Examples](/components/editor) show it in use.
