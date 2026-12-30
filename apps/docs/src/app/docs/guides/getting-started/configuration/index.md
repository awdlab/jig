Everything `provideJigControls` accepts, in one place. The first argument is a
config object; every following argument is an opt-in feature.

```ts
provideJigControls(config, ...features);
```

Only the config is required, and within it only `theme.preset` really matters —
everything else has a working default.

### Config reference

```ts
provideJigControls({
  logLevel: 'info',
  disableAnimations: false,
  respectReducedMotion: true,
  customTranslations: { fr: () => import('./i18n/fr').then(m => m.fr) },
  language: undefined,
  syncDocumentLang: true,
  theme: {
    preset: nova,
    lazyLoaded: false,
    styleScope: null,
    cssLayer: 'jig',
    namePrefix: 'jig-',
  },
  defaults: {
    stateStorage: 'localstorage',
    inputField: { showRequiredMarker: false },
    dialog: { fullscreen: 'auto' },
    drawer: { fullscreen: 'auto' },
    kbd: { keyNames: false },
    tooltip: {/* … */},
  },
});
```

#### Top level

| Option                 | Type                                          | Default  | Description                                                                                                                                                                                            |
| ---------------------- | --------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `logLevel`             | `'debug' \| 'info' \| 'warn' \| 'error'`      | `'info'` | How much the library logs. Raise it to `'warn'` in production to silence informational output.                                                                                                         |
| `disableAnimations`    | `boolean`                                     | `false`  | Turns off control animations globally; if the OS also reports reduced motion, the reduced-motion tiers take precedence for loading indicators. See [Animations](/guides/animations).                   |
| `respectReducedMotion` | `boolean`                                     | `true`   | Reduces control animations while the OS reports `prefers-reduced-motion: reduce` — one-shot animations collapse, loading indicators slow, decorative loops stop. See [Animations](/guides/animations). |
| `customTranslations`   | `Record<string, () => Promise<Translations>>` | —        | Extra languages, loaded on demand. See [i18n](/guides/i18n).                                                                                                                                           |
| `language`             | `string \| null`                              | —        | Initial language for the built-in strings. Omitted, it adopts `<html lang>`; `null` uses the browser language. See [i18n](/guides/i18n).                                                               |
| `syncDocumentLang`     | `boolean`                                     | `true`   | Writes the active language back to `<html lang>` on every switch — screen readers rely on the attribute for pronunciation. Turn it off if the app sets it itself. See [i18n](/guides/i18n).            |

#### `theme`

| Option       | Type                 | Default  | Description                                                                                                                |
| ------------ | -------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------- |
| `preset`     | `Theme \| null`      | `null`   | The theme object (not a name). Required unless `lazyLoaded` is `true` — without one, controls throw.                       |
| `lazyLoaded` | `boolean`            | `false`  | Suppresses the "no theme" error, for apps that install a theme later at runtime.                                           |
| `styleScope` | `StyleScope \| null` | `null`   | Selector the token declarations are scoped to. `null` means `:root`. See [Styling & Overrides](/guides/styling-overrides). |
| `cssLayer`   | `string \| null`     | `'jig'`  | Wraps all generated CSS in a `@layer` of this name. Set to `null` to emit unlayered CSS.                                   |
| `namePrefix` | `string`             | `'jig-'` | Prefix for generated class names and CSS custom properties.                                                                |

> `cssLayer` is the lever for specificity. Everything the theme emits sits in
> one cascade layer, so **any** unlayered CSS of yours wins over it regardless
> of selector strength — no `!important`, no `::ng-deep`.

`styleScope` takes a selector descriptor rather than a raw string:

```ts
styleScope: { kind: 'class', name: 'my-app' } // .my-app { --jig-…: … }
styleScope: { kind: 'attribute', name: 'data-jig', value: 'on' }
styleScope: { kind: 'id', name: 'app-root' }
styleScope: { kind: 'tag', name: 'my-app' }
```

Use it to keep the design tokens off `:root` when the library lives inside a
larger page you do not own.

#### `defaults`

| Option                          | Type                                             | Default          | Description                                                                                                                                                                   |
| ------------------------------- | ------------------------------------------------ | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `stateStorage`                  | `'localstorage' \| 'sessionstorage' \| 'cookie'` | `'localstorage'` | Default backing store for every control's `storage` config. See [State Persistence](/guides/state-persistence).                                                               |
| `inputField.showRequiredMarker` | `boolean`                                        | `false`          | Mark the label of every input field whose control is required. Override per field with `[showRequiredMarker]`.                                                                |
| `dialog.fullscreen`             | `boolean \| 'auto'`                              | `'auto'`         | Whether dialogs fill the screen; `'auto'` does so only on compact viewports. Override per dialog with `[fullscreen]`.                                                         |
| `drawer.fullscreen`             | `boolean \| 'auto'`                              | `'auto'`         | Whether drawers fill the screen; `'auto'` does so only on compact viewports. Override per drawer with `[fullscreen]`.                                                         |
| `kbd.keyNames`                  | `boolean`                                        | `false`          | Show shortcuts as key names (`Ctrl Shift A`) instead of glyphs on Windows and Linux, in action buttons and the command palette too. Override per `jig-kbd` with `[keyNames]`. |
| `tooltip`                       | `TooltipOptions`                                 | see below        | Default options for every `jigTooltip`.                                                                                                                                       |

Tooltip defaults:

| Option               | Default         |
| -------------------- | --------------- |
| `placement`          | `'bottom'`      |
| `offset`             | `4`             |
| `showDelay`          | `'0.5s'`        |
| `hideDelay`          | `'0.1s'`        |
| `showArrow`          | `true`          |
| `showOnHover`        | `true`          |
| `showOnFocus`        | `true`          |
| `hideOnTooltipHover` | `false`         |
| `hideOnClick`        | `true`          |
| `autoAriaMode`       | `'description'` |

Any of these can still be overridden per tooltip.

### Features

Each `with*()` is opt-in — leave it out and none of its code ships.

| Feature                         | From                        | Enables                                                             |
| ------------------------------- | --------------------------- | ------------------------------------------------------------------- |
| `withDefaultIcons()`            | `@awdlab/jig/default-icons` | The built-in Tabler icon set for all semantic slots.                |
| `withCustomIcons(registry)`     | `@awdlab/jig/icon`          | Your own icon set. See [Icons](/guides/icons).                      |
| `withAutoColorScheme(options?)` | `@awdlab/jig/api/ng`        | Automatic light/dark switching. See [Dark Mode](/guides/dark-mode). |
| `withToasts(defaults?)`         | `@awdlab/jig/toast`         | The toast service and host.                                         |
| `withSnackbars(defaults?)`      | `@awdlab/jig/snackbar`      | The snackbar service and host.                                      |

A control that needs a feature you did not register fails loudly — an icon slot
with no registry throws at render, and the toast/snackbar managers throw when
injected without their feature.

### A complete setup

```ts
import { ApplicationConfig } from '@angular/core';
import { provideJigControls, withAutoColorScheme } from '@awdlab/jig/api/ng';
import { withDefaultIcons } from '@awdlab/jig/default-icons';
import { withSnackbars } from '@awdlab/jig/snackbar';
import { withToasts } from '@awdlab/jig/toast';
import { provideJigErrorsMessages } from '@awdlab/jig/errors';
import { nova } from '@awdlab/jig/themes/nova';

export const appConfig: ApplicationConfig = {
  providers: [
    provideJigControls(
      {
        logLevel: 'warn',
        theme: { preset: nova, cssLayer: 'jig' },
        defaults: { stateStorage: 'sessionstorage' },
      },
      withDefaultIcons(),
      withAutoColorScheme(),
      withToasts(),
      withSnackbars()
    ),
    provideJigErrorsMessages({ required: 'This field is required.' }),
  ],
};
```

### Reading the config

`JIG_CONFIG` is an injection token holding the resolved config, useful when you
build your own control on top of the library:

```ts
const config = inject(JIG_CONFIG);
config.theme.namePrefix; // 'jig-'
```
