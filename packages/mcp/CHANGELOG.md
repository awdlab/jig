# Changelog

## @awdlab/jig-mcp 0.0.9 (2026-12-30)

- **Recurrence input: `[followStart]="false"` leaves the rule alone when the app changes the start.** By default, a new value that differs only in `start` is still applied like a start picked in the panel, which can change the pattern, the end date and the start itself. With the option off, the value is shown as it is and `valueChange` fires only for changes made in the panel.

## @awdlab/jig-mcp 0.0.8 (2026-12-27)

- **Shared code for twin controls.** Filter field and filter builder, toast and snackbar, and the table's header and body cells use one implementation for what they have in common. Unused internal helpers are gone.

## @awdlab/jig-mcp 0.0.7 (2026-12-20)

- **Breaking: install only `@awdlab/jig`.** The planner, editor and chart ship inside it as `@awdlab/jig/planner`, `@awdlab/jig/editor` and `@awdlab/jig/chart`; their libraries (`@tiptap/*` and `@iconify/icons-tabler` for the editor, `chart.js`, `temporal-polyfill`) are optional peers you add only when you import them. The themes and type contracts are re-exported as `@awdlab/jig/themes/*` (the complex controls' parts sit next to each theme, e.g. `@awdlab/jig/themes/nova/planner`, and are added with `nova.with(novaPlanner)`) and `@awdlab/jig/custom-types`; `@awdlab/jig-themes` and `@awdlab/jig-custom-types` are now regular dependencies of `@awdlab/jig`. `@awdlab/jig-playwright` resolves theme templates through `@awdlab/jig`, and the MCP server serves the new import paths.

Migration: remove `@awdlab/jig-themes` and `@awdlab/jig-custom-types` from your dependencies, then rewrite imports and `declare module` targets — `@awdlab/jig-themes/…` becomes `@awdlab/jig/themes/…` and `@awdlab/jig-custom-types` becomes `@awdlab/jig/custom-types`. A file that augments `@awdlab/jig/custom-types` must also import it (`import type {} from '@awdlab/jig/custom-types';`), or TypeScript reports `Invalid module name in augmentation`.
- **Dialogs go fullscreen on phones.** New `fullscreen` input on `jig-dialog` (and `DialogConfig`): `'auto'` (default) fills the screen on viewports narrower or shorter than 600px, `true` always, `false` never. A fullscreen dialog opens as a modal, ignores `size`, `movable` and `resizable`, and slides up from the bottom in every theme. **Behaviour change:** existing dialogs now open fullscreen on phones; set `fullscreen="false"` to keep the floating look. With `closeButton=false`, provide your own way to close it — phones have no Escape key and there is no backdrop to tap. The compact-viewport check now uses a media query (`Platform.isCompactViewport`) instead of the page body's size, so drawers no longer go fullscreen on desktop pages with little content. `JigMovable` and `JigResizable` gain `reset()`, re-enabling `jigMovable` no longer replays the last drag, and `limitToViewport` clamps to the viewport instead of the page content, so a movable dialog on a short page no longer jumps to the top. `jigResizable` likewise clamps a resize to the viewport instead of the page body, whose height can be 0. A modal dialog's light dismiss now needs the press to start on the backdrop too, so a drag or text selection released outside no longer closes it. The Playwright `JigDialogHarness` gains `expectFullscreen()`.
- **Planner, editor and chart docs move into Components.** Their extra pages fold into one page each, so the MCP concepts change: the `planner-overview`, `planner-item-types`, `planner-editing`, `planner-features`, `editor-overview`, `editor-toolbar`, `chart-overview`, `planner-i18n`, `chart-types` and `planner-header` guides fold into the control usage, which now also carries the setup steps.
- **The MCP server knows the complex controls.** `get_control` and `list_controls` serve `jig-planner`, `jig-planner-header` and the item type and decoration templates with their `@awdlab/jig/planner` import, the planner guides are concepts (`planner-overview`, `planner-item-types`, …), and `scaffold_theme_part` imports planner templates from `@awdlab/jig/themes/templates/planner`. `jig-editor` and `jig-chart` are served the same way from `@awdlab/jig/editor` and `@awdlab/jig/chart`, with their `editor-*` and `chart-*` guides as concepts.

## @awdlab/jig-mcp 0.0.6 (2026-11-08)

- **Package manifests are aligned and every package ships its LICENSE.** `@awdlab/jig-themes`, `@awdlab/jig-custom-types`, `@awdlab/jig-mcp` and `@awdlab/jig-playwright` now include the MIT `LICENSE` file. `@awdlab/jig-custom-types` and `@awdlab/jig-playwright` are marked `sideEffects: false`. `@awdlab/jig` peers on `@floating-ui/dom@^1.8.0`.

**Breaking:** `@awdlab/jig-playwright` gains an `exports` map, so only the package root (and `package.json`) can be imported.

Migration:

- `@awdlab/jig-playwright/dist/...` deep imports → `@awdlab/jig-playwright`
- **Controls share one code style: prefixed CSS custom properties, `data-*` host state, attribute ARIA bindings and shared helpers.** CSS custom properties set by controls carry a `--jig-{control}-` prefix, host state is exposed as `data-*` attributes instead of classes, and ARIA/tabindex host bindings are attribute bindings. Toast and snackbar run on one shared notification manager (public API unchanged), a single `clamp()` in `@awdlab/jig/utils` replaces the local copies, and the empty `package.json` files in the entry point folders are gone.

Migration:

- Avatar CSS properties: `--size` → `--jig-avatar-size`, `--color` → `--jig-avatar-color`.
- Spinner CSS properties: `--size` → `--jig-spinner-size`, `--thickness` → `--jig-spinner-thickness`.
- Color picker CSS property: `--hue` → `--jig-color-picker-hue`.
- `jig-defer` host classes `.open` / `.hidden` → `[data-open]` / `[data-hidden]` attributes.
- Motion tier marker classes `.jig-motion-loop` / `.jig-motion-exact` / `.jig-motion-cosmetic` → `[data-jig-motion="loop"]` / `[data-jig-motion="exact"]` / `[data-jig-motion="cosmetic"]` (indeterminate `jig-progress`, `jig-spinner`, `jig-skeleton`, the snackbar progress bar).
- New export `clamp(value, min, max)` from `@awdlab/jig/utils`.

## @awdlab/jig-mcp 0.0.5 (2026-10-26)

- **The table hands sorting, filter UX and row-action anchoring back to the app.**

- `jig-table` gains `sortLocally`: set it to `false` and the header still drives `[(sort)]`, but rows render in the order given — the sort counterpart to `filterLocally`.
- `jigTableFilterableColumn` gains `…AutoApply` (apply / cancel buttons when `false`) and `…AllowMultiple` (a single condition when `false`); both default to `true` as before.
- List filters take `{ label, value }` items besides plain strings, in `jig-filter-field`'s `listOptions` and the table's `…Items`; the label shows, the value matches.
- `JigActionItem.callback` receives the triggering event, from row-action buttons and menu items alike, so an action can anchor a popover to `event.currentTarget`.
- `JigTableModule` now includes `JigTableSortableColumn` and `JigTableFilterableColumn`.
- MCP: `get_control` names each control's real entry point (e.g. `@awdlab/jig/table`) instead of the empty `@awdlab/jig` root, and the PrimeNG migration maps `p-table`, `pSortableColumn`, `p-columnFilter`, `pFrozenColumn` and `p-contextMenu` input by input.

## @awdlab/jig-mcp 0.0.4 (2026-10-26)

- **Labels now name and focus every control, not just native inputs.**

- New `jigFor` directive (`@awdlab/jig/directives`): `<label [jigFor]="slider">` takes a control (or an element id), puts the label first in the control's `aria-labelledby` — so the visible label wins over the control's own `label` — and focuses the control, or a group's active item, on click.
- `jig-input-field` labels through `jigFor`, so its label now names a projected select, calendar, tag-input or mask-input too, and its `labelledBy` reaches any projected control. The control keeps its own id.
- Every control renders its `inputId` on the element that carries its name; controls that do so on their host (slider, rating, otp, radio-group, list-box, tree, number-input) take the host's own `id` attribute. `jigInput` gains `inputId`, from its `id` or generated.
- Fixes: checkbox and switch `labelledBy` threw; `jig-button-group` exposes `role="group"` on its host and keeps its tab stop on the focused button; select-button keeps it on the selected option (arrow keys work again with a value); the select combobox is its tab stop; the editable select's input is a named `role="combobox"`; calendar is a single tab stop; inline calendar and inline color-picker are labelled groups; color-picker's fallback trigger name is translatable (`colorPicker.trigger`).
- `jig-input-field` gains `labelFor` for projected content that isn't a jig control; filter-field and filter-builder use it, so their input-mode summary is a focusable button (Enter/Space opens) named by the field label plus the summary.
- Breaking: `jig-input-field` drops its `inputId` input — set the id on the control instead (`<input jigInput id="x">`, `<jig-select inputId="x">`); the field label follows it.
- Breaking: calendar no longer falls back to a fixed "Date" label (translation key `calendar.input` removed) — name it like any other control.
- `JigSelectHarness` gains a `combobox` locator.

Release times are Central European Time (CET/CEST), the project's local time zone.

## @awdlab/jig-mcp 0.0.3 (2026-10-21 19:25 CEST)

### Changed

- Guidance update: `invalid` is set automatically by every form binding — signal, reactive and template-driven — and only needs binding for validity from outside Angular forms.

## @awdlab/jig-mcp 0.0.2 (2026-10-21 07:45 CEST)

### Changed

- Picks up `@modelcontextprotocol/sdk` `^1.32.1` and `zod` `^4.6.7`. No source changes.

## @awdlab/jig-mcp 0.0.1 (2026-08-27 12:02 CEST)

First stable release.

### Fixed

- The stdio JSON-RPC channel no longer breaks on startup. `init.js` was imported eagerly and pulls in `awesome-logging`, which writes escape sequences to stdout and hijacks stdin on import; it is now loaded lazily, only for the `init` command.

### Added

- The knowledge pack covers every public directive, including the table's structure directives.

## @awdlab/jig-mcp 0.0.1-next.1 (2026-08-07 22:32 CEST)

### Added

- Migration maps cover the newer controls: `p-rating`, `p-colorPicker` and `mat-stepper` map to `jig-rating`, `jig-color-picker` and `jig-stepper`/`jig-step`; `p-inputOtp`, `p-stepper`, `p-scroller`, `ejs-rating`, `ejs-stepper`, `ejs-colorpicker`, `ejs-otpinput`, `ejs-inplaceeditor` and `ejs-keyboard` are new entries.

### Changed

- Badges map to the `[jigBadge]` directive instead of `jig-tag`.
- The table recipe documents `dataSource` lazy loading; the form recipe documents `[jigErrors]` with signal forms.
- 65 controls in the pack, up from 62.

## @awdlab/jig-mcp 0.0.1-next.0 (2026-07-17 01:31 CEST)

- First prerelease: release readiness set up.
