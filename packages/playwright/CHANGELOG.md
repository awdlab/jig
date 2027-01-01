# Changelog

## @awdlab/jig-playwright 0.0.12 (2027-01-01)

- **Planner: `swipe` now works in every view, not just the month.** Days, weeks, years and the agenda follow the finger and slide with the header's buttons, too. Paging keeps the hours in view. A week wider than the planner scrolls sideways first and pages at its edge; `jig-swipe-view` does the same for any content that scrolls sideways.

## @awdlab/jig-playwright 0.0.11 (2026-12-23)

- **Editor: Escape closes the surrounding dialog, and spaces and table cells are kept.** Escape in the text no longer gets swallowed. Spaces that HTML would collapse are written into the value as `&nbsp;`, so they survive loading it again. A pasted or loaded table becomes one line per row with ` | ` between the cells.
- **Menu items can be checked or current.** A `MenuItem` takes `checked` and `type: 'radio' | 'checkbox'`: it is announced as `menuitemradio` or `menuitemcheckbox` with `aria-checked`, and shows a check mark (`iconChecked` replaces it). An item whose `route` is the current page gets `aria-current="page"` and bold text. Custom icon registries passed to `withCustomIcons()` need the new `menu-checked` key.
- **The planner's month view can be swiped (#164).** With `swipe="full"` or `swipe="grid"` the neighbouring month follows the finger, and `step()` slides to it. `grid` leaves out the neighbour's items until it has come to rest, which is cheaper with many items. The movement is set with `--jig-planner-swipe-duration` and `--jig-planner-swipe-easing`.
- **Snackbar action labels stay on one line.** When the text and the actions do not fit beside each other, the actions move below the text instead of wrapping their labels out of the buttons. `JigSnackbarHarness` gains an `actions` locator.
- **New `jig-swipe-view` (beta): swipe through your own pages.** One template renders a numbered row of pages, and the neighbouring page follows the finger. It has `min`, `max` and `loop`, `step()` for buttons, and a `state` per page so expensive content can wait until the page is at rest. The planner's month view now uses it; its API and behaviour stay the same.

## @awdlab/jig-playwright 0.0.10 (2026-12-20)

- **Breaking: install only `@awdlab/jig`.** The planner, editor and chart ship inside it as `@awdlab/jig/planner`, `@awdlab/jig/editor` and `@awdlab/jig/chart`; their libraries (`@tiptap/*` and `@iconify/icons-tabler` for the editor, `chart.js`, `temporal-polyfill`) are optional peers you add only when you import them. The themes and type contracts are re-exported as `@awdlab/jig/themes/*` (the complex controls' parts sit next to each theme, e.g. `@awdlab/jig/themes/nova/planner`, and are added with `nova.with(novaPlanner)`) and `@awdlab/jig/custom-types`; `@awdlab/jig-themes` and `@awdlab/jig-custom-types` are now regular dependencies of `@awdlab/jig`. `@awdlab/jig-playwright` resolves theme templates through `@awdlab/jig`, and the MCP server serves the new import paths.

Migration: remove `@awdlab/jig-themes` and `@awdlab/jig-custom-types` from your dependencies, then rewrite imports and `declare module` targets — `@awdlab/jig-themes/…` becomes `@awdlab/jig/themes/…` and `@awdlab/jig-custom-types` becomes `@awdlab/jig/custom-types`. A file that augments `@awdlab/jig/custom-types` must also import it (`import type {} from '@awdlab/jig/custom-types';`), or TypeScript reports `Invalid module name in augmentation`.
- **Dialogs go fullscreen on phones.** New `fullscreen` input on `jig-dialog` (and `DialogConfig`): `'auto'` (default) fills the screen on viewports narrower or shorter than 600px, `true` always, `false` never. A fullscreen dialog opens as a modal, ignores `size`, `movable` and `resizable`, and slides up from the bottom in every theme. **Behaviour change:** existing dialogs now open fullscreen on phones; set `fullscreen="false"` to keep the floating look. With `closeButton=false`, provide your own way to close it — phones have no Escape key and there is no backdrop to tap. The compact-viewport check now uses a media query (`Platform.isCompactViewport`) instead of the page body's size, so drawers no longer go fullscreen on desktop pages with little content. `JigMovable` and `JigResizable` gain `reset()`, re-enabling `jigMovable` no longer replays the last drag, and `limitToViewport` clamps to the viewport instead of the page content, so a movable dialog on a short page no longer jumps to the top. `jigResizable` likewise clamps a resize to the viewport instead of the page body, whose height can be 0. A modal dialog's light dismiss now needs the press to start on the backdrop too, so a drag or text selection released outside no longer closes it. The Playwright `JigDialogHarness` gains `expectFullscreen()`.
- **New `@awdlab/jig/planner` control.** `jig-planner` shows events and tasks from several calendars in day, week, month, year and agenda views, with drag, resize, create and keyboard editing that only emits the proposed change. Custom item types register their own templates with `jigPlannerItemType`, and `providePlanner(…)` features transform items, guard edits and draw decorations such as working hours. `jig-planner-header` adds the navigation. Its strings live in jig's `I18n` under the `planner` key (English and German). Its styles are added with `nova.with(novaPlanner)` (also `shadePlanner`, `materialPlanner`). `ThemeTemplate` in `@awdlab/jig-themes` is now an interface, so packages can register their own controls. `@awdlab/jig-playwright` gains `JigPlannerHarness` and `JigPlannerHeaderHarness`.
- **New `jig-recurrence-input` control with RRULE helpers.** Edit a repeating date as a field with a popover or inline, with a `Temporal`-based value. `toRRule`, `parseRRule`, `expandRecurrence` and `describeRecurrence` are exported alongside the control. Monthly and yearly rules support Outlook-style patterns such as the last weekday or the second Sunday of May. The icon registry gains a required `recurrence-trigger` key, so consumers supplying a full custom `JIG_ICON_REGISTRY` must add it.
- **Native date and time pickers on touch devices.** New `jig-time-input` (`@awdlab/jig/time-input`): a time of day whose value is always `'HH:mm'` (`'HH:mm:ss'` with `showSeconds`), a mask on desktop and the platform's own `<input type="time">` on touch devices, with `format`, `min` / `max` and `native`. `jig-calendar` gets the same `native` input (`'auto' | 'always' | 'never'`): in native mode the field is `<input type="date">` (`datetime-local` with `showTime`), the calendar icon opens the platform picker, and the value stays a `Date`. Its popup time field is now a `jig-time-input`. `Platform.isTouchDeviceAfterRender` is `isTouchDevice` that stays `false` until the first render, so SSR hydration matches. The input theme hides the native picker indicator and styles native date and time fields; `input[jigInput]` of a date or time type no longer reports `empty`. `formatDate` / `parseDate` moved to `@awdlab/jig/mask-input` (still re-exported from `@awdlab/jig/calendar`). The Playwright package adds `JigTimeInputHarness` and `JigCalendarHarness.native`.

Behaviour change: `native` defaults to `'auto'`, so on touch devices every `jig-calendar` now opens the platform's date picker instead of the popup. Set `native="never"` to keep the popup.
- **New `@awdlab/jig/editor` package with `jig-editor`.** A rich text editor built on Tiptap. Its value is an HTML string, so it works with signal forms, reactive forms and `[(value)]`. The toolbar (`tools`, `DEFAULT_EDITOR_TOOLS`) covers undo and redo, headings, bold, italic, underline, strikethrough, code, lists, quotes, code blocks, dividers and links; Tiptap loads on first use. `instance` exposes the Tiptap editor, and the strings follow the jig language (English and German).

**Editor theme parts.** `novaEditor`, `shadeEditor` and `materialEditor` (from `@awdlab/jig/themes/<theme>/editor`) are added with `theme.with(...)`; `ThemeTemplate.editor` types `pt` for the editor.

**`JigEditorHarness`** drives `jig-editor` in Playwright tests.
- **`jig-board` columns move by keyboard.** With `columnsMovable`, each column header starts with a move handle (a button named "Move column …", new theme classes `column-handle` and `column-handle-icon`, default icon `board-column-move`, overridable with `iconColumnMove`). Space or Enter picks the column up, Left/Right move it one place, Home/End to the ends, Space or Enter drop it and Escape or focus loss cancel; each step is announced, `columnMoved` fires once on the drop, the picked-up column carries `data-grabbed`, and the handle gets the focus back after the move is applied. The handle is also a pointer drag handle. `JigBoardColumnHarness` gains `handle` and `JigBoardHarness` `keyboardMoveColumn()`.
- **New `@awdlab/jig/board` entry with Kanban board model helpers.** `BoardColumn`, `BoardCard`, `applyBoardMove` and `applyBoardColumnMove` describe a board and apply card and column moves to plain arrays without mutating them.

**New `jig-board` control.** A Kanban board with pointer, touch (long press) and keyboard drag, a ghost, drop indicators and edge auto-scroll. Space picks a card up and Enter emits `cardClicked`. It emits `cardMoved`, and `columnMoved` when `columnsMovable` is set, without changing its inputs, marks columns over their soft `limit` with `data-over-limit`, and ships the `ThemeTemplate.board` scope with English and German strings. `focusCard(id)` focuses a card after the next render.

**Board theme parts and test harness.** The base, nova, shade and material themes style `jig-board` (scrolling columns, ghost, drop indicator, over-limit and grabbed states, snap scrolling on mobile), and `JigBoardHarness` drives it in Playwright tests.
- **`jig-board` columns can cap their cards behind a "Show more" button.** `BoardColumn.shown` sets how many cards a column renders at first and `showMoreStep` how many more each click reveals (`shown` when unset); the header and footer `count` stays the full total. The button is a `jigButton` with the new theme class `show-more`, labelled by the `board.showMore` translation or the new `labelShowMore` input (a string, or a function of the hidden count for a label that names it). Drops and keyboard moves land among the shown cards, so `cardMoved`'s `index` still counts from the top. `JigBoardColumnHarness` gains `showMoreButton`.
- **New `@awdlab/jig/chart` package with `jig-chart`.** A chart built on Chart.js that takes its colours and fonts from the jig theme. Datasets without colours get the theme's eight-colour series palette, `options` are Chart.js options merged over themed defaults, and the chart redraws when dark mode or the theme changes. `elementClicked` reports clicked data points, `instance` exposes the Chart.js chart, and the data is also offered to screen readers as a hidden table. Chart.js loads on first use.

**Chart theme parts.** `novaChart`, `shadeChart` and `materialChart` (from `@awdlab/jig/themes/<theme>/chart`) are added with `theme.with(...)`, and `ThemeTemplate.chart` types `pt` for the chart; the parts expose the theme as `--jig-chart-*` custom properties.

**`JigChartHarness`** drives `jig-chart` in Playwright tests.

## @awdlab/jig-playwright 0.0.9 (2026-11-08)

- **Package manifests are aligned and every package ships its LICENSE.** `@awdlab/jig-themes`, `@awdlab/jig-custom-types`, `@awdlab/jig-mcp` and `@awdlab/jig-playwright` now include the MIT `LICENSE` file. `@awdlab/jig-custom-types` and `@awdlab/jig-playwright` are marked `sideEffects: false`. `@awdlab/jig` peers on `@floating-ui/dom@^1.8.0`.

**Breaking:** `@awdlab/jig-playwright` gains an `exports` map, so only the package root (and `package.json`) can be imported.

Migration:

- `@awdlab/jig-playwright/dist/...` deep imports → `@awdlab/jig-playwright`
- **Template scopes and class names are kebab-case everywhere.** The spin-buttons and scroll-shadow scopes and the snackbar, toast and input-field class names now follow the kebab-case convention, so generated classes and `pt` keys change. Custom CSS or `pt` configs targeting the old names must update.

Migration:

- Scope `spinButtons` → `spin-buttons` (`.jig-spinButtons-*` → `.jig-spin-buttons-*`).
- Scope `scrollShadow` → `scroll-shadow` (`.jig-scrollShadow-*` → `.jig-scroll-shadow-*`).
- Snackbar: `defaultHeader` → `default-header`, `defaultHeaderText` → `default-header-text`, `defaultContent` → `default-content`, `progressBar` → `progress-bar` (keyframes `jig-snackbar-progressBar` → `jig-snackbar-progress-bar`), `closeButton` → `close-button`.
- Toast: `defaultHeader` → `default-header`, `defaultHeaderText` → `default-header-text`, `defaultContent` → `default-content`.
- Input field: `labelKind-*` → `label-kind-*` (e.g. `.jig-input-field-labelKind-on` → `.jig-input-field-label-kind-on`).
- Playwright: `themeClasses()` keys for the classes above follow the new names (e.g. `classes['default-header']`).
- **Harness indexed accessors are all `get{X}ByIndex(index)`.** Every harness method that returns a part by position now uses the same name shape, `JigMenuHarness.getItemByIndex` is synchronous, and new harnesses cover icon, number input and single radios.

Migration:

- `JigButtonGroupHarness` / `JigSelectButtonHarness`: `getButtonAt` → `getButtonByIndex`; `JigSelectButtonHarness`: `clickButtonAt` → `clickButtonByIndex`, `expectSelectedAt` → `expectSelected`.
- `JigTableHarness`: `row` → `getRowByIndex`, `cell` → `getCellByIndex`, `rowCells` → `getRowCellsByIndex`, `headerCell` → `getHeaderCellByIndex`, `rowCheckbox` → `getRowCheckboxByIndex`, `sortControl` → `getSortControlByIndex`, `columnFilter` → `getColumnFilterByIndex`, `groupHeader` → `getGroupHeaderByIndex`, `rowAction` → `getRowActionByIndex`.
- `JigFilterBuilderHarness` / `JigFilterFieldHarness`: `row` → `getRowByIndex`, `propertySelect` → `getPropertySelectByIndex`, `operatorSelect` → `getOperatorSelectByIndex`, `valueSelect` → `getValueSelectByIndex`, `valueInput` → `getValueInputByIndex`, `removeButton` → `getRemoveButtonByIndex`.
- `JigFilterBarHarness`: `chip` → `getChipByIndex`.
- `JigTagInputHarness`: `tag` → `getTagByIndex`, `removeButton` → `getRemoveButtonByIndex`.
- `JigUploadHarness`: `item` → `getItemByIndex`, `name` → `getNameByIndex`, `actionButton` → `getActionButtonByIndex`.
- `JigToastHostHarness`: `getToast` → `getToastByIndex`; `JigSnackbarHostHarness`: `getSnackbar` → `getSnackbarByIndex`.
- `JigRadioGroupHarness`: `radio(index)` (a `Locator`) → `getRadioByIndex(index)` (a `JigRadioHarness`; use `.locator` for the element).
- `JigMenuHarness.getItemByIndex` returns the `Locator` directly — drop the `await`.
- Type `ToolbarPlacement` → `JigToolbarPlacement`.
- New: `JigIconHarness`, `JigNumberInputHarness` (spin buttons via `increment()` / `decrement()`), `JigRadioHarness`; `JigMenuHarness.menu` / `expectOpened()` / `getItemByLabel()`, `JigCommandHarness.getItemByLabel()`, `JigOtpHarness.getCellByIndex()`, `JigInputFieldHarness.root`, `JigTableHarness.expectRowClass()` / `getRowActionsBarByIndex()`; `JigInputHarness.expectValue` accepts a `RegExp`.

## @awdlab/jig-playwright 0.0.8 (2026-10-26)

- **`jig-calendar` takes `min` and `max` date bounds.** Days outside the range render disabled with `aria-disabled` and ignore clicks and Enter/Space, while every month stays navigable so out-of-range days can still carry context; a typed date outside the range is clamped to the nearest bound instead of being committed. Bounds compare by calendar day, so their time of day does not matter. Both inputs accept `undefined`, so a signal forms `min()`/`max()` rule binds straight onto the calendar. Themes style the new `day-disabled` class, custom day templates receive a `disabled` flag, and `JigCalendarHarness` gains a `dayDisabled` locator.
- **Labels now name and focus every control, not just native inputs.**

- New `jigFor` directive (`@awdlab/jig/directives`): `<label [jigFor]="slider">` takes a control (or an element id), puts the label first in the control's `aria-labelledby` — so the visible label wins over the control's own `label` — and focuses the control, or a group's active item, on click.
- `jig-input-field` labels through `jigFor`, so its label now names a projected select, calendar, tag-input or mask-input too, and its `labelledBy` reaches any projected control. The control keeps its own id.
- Every control renders its `inputId` on the element that carries its name; controls that do so on their host (slider, rating, otp, radio-group, list-box, tree, number-input) take the host's own `id` attribute. `jigInput` gains `inputId`, from its `id` or generated.
- Fixes: checkbox and switch `labelledBy` threw; `jig-button-group` exposes `role="group"` on its host and keeps its tab stop on the focused button; select-button keeps it on the selected option (arrow keys work again with a value); the select combobox is its tab stop; the editable select's input is a named `role="combobox"`; calendar is a single tab stop; inline calendar and inline color-picker are labelled groups; color-picker's fallback trigger name is translatable (`colorPicker.trigger`).
- `jig-input-field` gains `labelFor` for projected content that isn't a jig control; filter-field and filter-builder use it, so their input-mode summary is a focusable button (Enter/Space opens) named by the field label plus the summary.
- Breaking: `jig-input-field` drops its `inputId` input — set the id on the control instead (`<input jigInput id="x">`, `<jig-select inputId="x">`); the field label follows it.
- Breaking: calendar no longer falls back to a fixed "Date" label (translation key `calendar.input` removed) — name it like any other control.
- `JigSelectHarness` gains a `combobox` locator.

## @awdlab/jig-playwright 0.0.7 (2026-10-24)

- **Three filter controls, named for what each one lets you configure.** `jig-filter` is now `jig-filter-field`: conditions over one field the host fixes, which is what a table column filter always was. `jig-filter-builder` is new in substance — each condition picks its own property, so a list of users can be filtered by "e-mail contains @gmail.com and role is Admin" — and `jig-filter-bar` composes the builder with a debounced search box, a trigger badged with the active condition count, and removable condition chips. The bar is display-agnostic: put a list box, a tree or your own markup beneath it. `jig-list-box` and `jig-tree` already take the same `items`, `filter` and `filterText` inputs, so one recipe covers both, and the bar's docs carry it.

The vocabulary is consistent across all three: a **property** is what a condition filters on, described by `JigFilterProperty` (`key`, `label`, `dataType`, optional `listOptions` and `selector`); a computed property uses `computedKey` and must supply a `selector`. Keys are checked against the item type via `Extract<AllKeysOfUnion<TData>, string>`, the shape `jig-table` already uses for column keys, so a typo is a compile error rather than a condition that silently matches nothing. `executePropertyFilter`, `readFilterPropertyValue` and `filterPropertyId` ship from `@awdlab/jig/api`, and `JigItemsData` exposes a `JigItem`'s payload type beside the existing `JigItemsValue`.

**Migration.** `jig-filter` → `jig-filter-field` (`JigFilter` → `JigFilterField`, entry point `@awdlab/jig/filter-field`, theme scope `filter-field`, `ThemeTemplate` key `filterField`). The config types (`JigFilterConfig`, `JigFilterConditionConfig`, `JigFilterDataType`, `JigFilterOperatorId`) keep their names, so `jig-table` column filters need only the import path updated. `jig-filter-list-box`, added earlier in this release line, is removed: compose `jig-filter-bar` with whatever you display instead, which avoids a filter-x variant per display type.

**Custom filter templates.** All three controls take a `templateFilter` (or an `<ng-template #filter>`), and `jigTableFilterableColumn` takes a matching `…Template` input, so a column's popover can be a slider, a rating, or a lookup against your own backend. The template replaces the condition rows only — the trigger, the summary and the footer stay, so `autoApply` keeps its Apply and Cancel. It writes an ordinary configuration back through the context's `setValue`, which is what keeps the rest working unchanged: the same matcher filters, the chips still render, the config still serializes for a server. The context carries the configuration as `$implicit`, the `data`, the `dataType` (or `properties` on the builder), `disabled` and `readonly`, and `setValue` / `apply` / `cancel` / `clear` / `close`. `jig-filter-bar` forwards its template to the builder it embeds.

## @awdlab/jig-playwright 0.0.6 (2026-10-23)

- **Row action buttons carry `data-testid` like every other control.** The action button template — the one behind both the inline row action bar and the row context menu — rendered the `testId` of an action as `data-test-id`, so Playwright's `getByTestId` never matched a row action while it matched every other control. The attribute is now `data-testid`; `JigTableHarness.rowAction()` looks for the new spelling.

Release times are Central European Time (CET/CEST), the project's local time zone.

## @awdlab/jig-playwright 0.0.5 (2026-10-21 07:45 CEST)

### Changed

- Peers on `@playwright/test` `^1.64.1`, and the Angular catalog moves to 22.2.3. No source changes.

## @awdlab/jig-playwright 0.0.4 (2026-08-17 23:36 CEST)

- Release tooling only. No harness changes.

## @awdlab/jig-playwright 0.0.3 (2026-08-17 22:53 CEST)

- Release tooling only. No harness changes.

## @awdlab/jig-playwright 0.0.2 (2026-08-17 22:07 CEST)

- Release pipeline fixes. No harness changes.

## @awdlab/jig-playwright 0.0.1 (2026-08-13 23:22 CEST)

First stable release.

### Added

- Harnesses for the new controls: `JigTagInputHarness`, `JigDropdownListHarness`, `JigSkeletonHarness`, `JigMeterHarness` and `JigToolbarHarness`.
- `JigSliderHarness` covers range mode (two handles, `valueCommit`).

### Changed

- `JigSelectHarness` keeps `listBox` and `popoverContent` as forwarding getters onto the extracted dropdown, so existing tests need no change.

## @awdlab/jig-playwright 0.0.1-next.2 (2026-08-07 22:32 CEST)

### Fixed

- `JigScrollerHarness.scrollToIndex` scrolled the wrong element and silently did nothing.

### Changed

- The axe helper scans the `wcag22aa` rule set with `color-contrast` enabled. Only `region` stays globally disabled (a test-wrapper artifact), and the four controls that carried `test.fixme` a11y checks now pass.

## @awdlab/jig-playwright 0.0.1-next.1 (2026-07-20 21:47 CEST)

### Added

- `JigOtpHarness` for the new `jig-otp` control.

## @awdlab/jig-playwright 0.0.1-next.0 (2026-07-17 01:31 CEST)

- First prerelease: release readiness set up.
