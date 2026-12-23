### Install

One package holds the controls and their themes:

```bash
pnpm add @awdlab/jig
```

The controls hold behavior, the themes under `@awdlab/jig/themes/*` hold styling. Without a
theme preset every control stays unstyled and throws at runtime.

### Peer dependencies

The library targets **Angular 22+** and expects these peers in your app:

- `@angular/common`, `@angular/compiler`, `@angular/core`, `@angular/forms`,
  `@angular/platform-browser`, `@angular/router`
- `@floating-ui/dom` — positioning for overlays (tooltip, popover, select…)
- `@ngneers/signal-translate`, `rxjs`

`@iconify/icons-tabler` is an **optional** peer. It's only pulled in by the
[`withDefaultIcons()`](/guides/icons) feature — if you supply your own icon set with
`withCustomIcons()`, you don't need it.

The add-on controls, marked **Add-on** in the components menu, need their libraries only when
you import them. Their styles are not part of a theme's main import either: add them with
`nova.with(novaPlanner, novaEditor, novaChart)`, as each control's Setup section shows.

| Import                                             | Optional peers                                                                                                                           |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| [`@awdlab/jig/planner`](/components/planner#setup) | `temporal-polyfill` (browsers without native Temporal)                                                                                   |
| [`@awdlab/jig/editor`](/components/editor#setup)   | `@tiptap/core`, `@tiptap/extensions`, `@tiptap/pm`, `@tiptap/starter-kit`, `@tiptap/markdown` (Markdown values), `@iconify/icons-tabler` |
| [`@awdlab/jig/chart`](/components/chart#setup)     | `chart.js`                                                                                                                               |

Most likely you have to add these to your app and are already using the others:

```bash
pnpm add @floating-ui/dom @ngneers/signal-translate @iconify/icons-tabler
```

> **No Tailwind, no CSS import.** Control styling is generated and injected at runtime by
> the theme engine — there is no stylesheet to import and Tailwind is not required to
> consume the library.
>
> The theme also sets `box-sizing: border-box` on all elements of the page, see
> [Global `border-box`](/guides/styling-overrides#global-border-box).

### Register the provider

Add `provideJigControls` to your application config, passing a theme preset and any
optional features you want:

```ts
import { ApplicationConfig } from '@angular/core';
import { provideJigControls, withAutoColorScheme } from '@awdlab/jig/api/ng';
import { withDefaultIcons } from '@awdlab/jig/default-icons';
import { withToasts } from '@awdlab/jig/toast';
import { withSnackbars } from '@awdlab/jig/snackbar';
import { nova } from '@awdlab/jig/themes/nova';

export const appConfig: ApplicationConfig = {
  providers: [
    provideJigControls(
      { theme: { preset: nova } }, // the preset is a Theme object, not a string
      withDefaultIcons(), // register the built-in Tabler icon set
      withAutoColorScheme(), // enable automatic light/dark mode
      withToasts(),
      withSnackbars()
    ),
  ],
};
```

Only the config object is required — every `with*()` feature is opt-in. Drop the ones you
don't need.

### Next steps

- [Usage](/guides/usage) — import and render a control.
- [Theming › Dark Mode](/guides/dark-mode) — the details behind `withAutoColorScheme()`.
