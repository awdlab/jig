# Changelog

## @awdlab/jig 0.0.15 (2026-12-12)

- **The `jig-input-field` clear button works with `jig-select`.**

- It empties the selection (`null`, or `[]` with `multiple`) and focuses the select; before, clicking it did nothing.
- It sits right before the select's chevron instead of at the start of the field.
- It only exists while the select has a value and is neither disabled nor readonly.
- It no longer disappears because the select's filter input is empty.
- **Fixes to `jig-calendar` values and its popup on touch devices.**

- A first picked day no longer carries time parts the calendar does not show: without `showTime` the value is at midnight, as for a typed date, and without `showSeconds` seconds and milliseconds are zero.
- Leaving a half-filled input brings back the text of the value that is still set. Before, the input kept showing the half-typed date while the value stayed unchanged.
- A day picked while a 29th to 31st is the base date no longer lands in the following month.
- On touch devices the calendar icon now opens the popup; before, only a keyboard could open it there. Tapping the input still only types, and `show()` now works on touch devices too.

## @awdlab/jig 0.0.14 (2026-11-08)

- **Package manifests are aligned and every package ships its LICENSE.** `@awdlab/jig-themes`, `@awdlab/jig-custom-types`, `@awdlab/jig-mcp` and `@awdlab/jig-playwright` now include the MIT `LICENSE` file. `@awdlab/jig-custom-types` and `@awdlab/jig-playwright` are marked `sideEffects: false`. `@awdlab/jig` peers on `@floating-ui/dom@^1.8.0`.

**Breaking:** `@awdlab/jig-playwright` gains an `exports` map, so only the package root (and `package.json`) can be imported.

Migration:

- `@awdlab/jig-playwright/dist/...` deep imports → `@awdlab/jig-playwright`
- **Theme kinds, colors and keys line up across themes.** Shade's message and tag offer the same kinds as Nova and Material, and its message and spinner follow the `color` input. Shade and Material apply their `font.family` token once to every control instead of per part. Theme kinds and defaults are looked up by the camelCase control name, so Material's `inputField` kinds are typed and still applied. The theme part lists and imports are sorted alphabetically.

Migration:

- Shade message: `kind="destructive"` → `color="destructive"`. The kinds are now `default`, `outlined` and `simple`.
- Shade tag: the kinds are now `default` and `pill`. `kind="destructive"` → `color="destructive"`; `kind="secondary"` → `kind="default"` (both rendered the same); `kind="outline"` is removed.
- Material `KINDS['input-field']` → `KINDS.inputField` (also in `customizeKinds` and `theme.defaults`).
- Theme key `'color-picker'` → `colorPicker` (`ThemeTemplate`, `baseStyles`, `JigBase`/`ValueControlBase` generics). The scope and CSS classes stay `color-picker`.
- `unstyledBase` is removed from `@awdlab/jig-themes/base`. Use `baseStyles` to build your own theme.
- The hint template drops its `color-*` classes; no theme styled them. Use `kind` for hint severity.
- **Controls share one code style: prefixed CSS custom properties, `data-*` host state, attribute ARIA bindings and shared helpers.** CSS custom properties set by controls carry a `--jig-{control}-` prefix, host state is exposed as `data-*` attributes instead of classes, and ARIA/tabindex host bindings are attribute bindings. Toast and snackbar run on one shared notification manager (public API unchanged), a single `clamp()` in `@awdlab/jig/utils` replaces the local copies, and the empty `package.json` files in the entry point folders are gone.

Migration:

- Avatar CSS properties: `--size` → `--jig-avatar-size`, `--color` → `--jig-avatar-color`.
- Spinner CSS properties: `--size` → `--jig-spinner-size`, `--thickness` → `--jig-spinner-thickness`.
- Color picker CSS property: `--hue` → `--jig-color-picker-hue`.
- `jig-defer` host classes `.open` / `.hidden` → `[data-open]` / `[data-hidden]` attributes.
- Motion tier marker classes `.jig-motion-loop` / `.jig-motion-exact` / `.jig-motion-cosmetic` → `[data-jig-motion="loop"]` / `[data-jig-motion="exact"]` / `[data-jig-motion="cosmetic"]` (indeterminate `jig-progress`, `jig-spinner`, `jig-skeleton`, the snackbar progress bar).
- New export `clamp(value, min, max)` from `@awdlab/jig/utils`.
- **Outputs, directive inputs and template classes follow one naming scheme.** Outputs are `*Change` (state moved), a past participle (it happened) or a present participle (it is about to happen) — never a bare verb or noun. Directive inputs are aliased `jig{Directive}{Prop}`, template inputs use a `template` prefix, boolean inputs accept bare attributes, and every `{Name}Templates` base class is exported from its entry point. The roving focus directives move to the `@awdlab/jig/roving-group` entry point.

Migration:

- Upload outputs: `(upload)` → `(uploadRequested)`, `(remove)` → `(fileRemoved)`, `(retry)` → `(retryRequested)`, `(cancelUpload)` → `(uploadCancelled)`.
- Snackbar `(closeSnackbar)` → `(closed)`; toast `(closeToast)` → `(closed)`.
- Menu `(closeAll)` → `(allClosed)`.
- Paginator `(value)` → `(stateChange)`.
- Slider `(valueCommit)` → `(valueCommitted)`.
- Tree `(nodeExpand)` → `(nodeExpanded)`.
- `jigDrag` `(dragStart)` → `(dragStarted)`, `(dragEnd)` → `(dragEnded)`.
- Calendar internals: `CalendarDays` → `JigCalendarDays`, `CalendarTime` → `JigCalendarTime`; days outputs `previousMonth` → `previousMonthRequested`, `nextMonth` → `nextMonthRequested`, `timeChanged` → `timeChange`; days inputs `dayTemplate`/`weekDayTemplate`/`timeTemplate`/`yearTemplate`/`monthTemplate` → `templateDay`/`templateWeekDay`/`templateTime`/`templateYear`/`templateMonth`.
- Entry point `@awdlab/jig/roving-focus` → `@awdlab/jig/roving-group` (docs route `/components/roving-focus` → `/components/roving-group`). `JigRovingGroup` and `[jigRovingGroup]` are unchanged.
- `jigRovingGroup` attributes: `orientation` → `jigRovingGroupOrientation`, `rovingMode` → `jigRovingGroupMode`, `rovingWrap` → `jigRovingGroupWrap`, `rovingDisabled` → `jigRovingGroupDisabled`. Class properties: `rovingMode` → `mode`, `rovingWrap` → `wrap`, `rovingDisabled` → `disabled`.
- `jig-radio-group` input `rovingWrap` → `wrap`.
- `jigScrollShadow` attribute `scrollShadowTarget` → `jigScrollShadowTarget` (property `target`).
- Scroller attribute selector `[jig-scroller]` → `[jigScroller]`.
- Rating input `indicatorTemplate` → `templateIndicator`.
- Class properties behind unchanged attribute names: `JigErrors` `jigErrorsHint`/`jigErrorsShowOn`/`jigErrorsMode`/`jigErrorsMessages`/`jigErrorsCustom` → `hint`/`showOn`/`mode`/`messages`/`custom`; `JigMovable` `jigMovable`/`jigMovableDragHandle`/`jigMovableChangeCursor`/`jigMovableLimitToViewport` → `enabled`/`dragHandle`/`changeCursor`/`limitToViewport`; `JigResizable` `jigResizable`/`jigResizableSizeLimits` → `enabled`/`sizeLimits`; `JigTableFilterableColumn` `jigTableFilterableColumn{Type,Items,AutoApply,AllowMultiple,Template,Operators,DefaultOperator,Label}` → `type`/`items`/`autoApply`/`allowMultiple`/`template`/`operators`/`defaultOperator`/`label`.
- Classes: `TooltipComponent` → `JigTooltipContent`, `JigTableTemplates` → `TableTemplates` (now a `@Directive()`), `AccordionTemplates` → `AccordionPanelTemplates`.
- New exports: every `{Name}Templates` base class (including the new `HintTemplates`, `DeferTemplates` and `ToolbarRegionTemplates`) and the accordion types (`HeaderTemplateType`, `AccordionControl`, `ACCORDION_CONTROL`).
- `booleanAttribute` transforms on dialog `movable`/`resizable`, snackbar and toast `closable`, input-field `showRequiredMarker` and the tooltip boolean inputs; `optionalBooleanAttribute` now also maps `null` to `undefined` (inherit). Unset `showRequiredMarker` and tooltip booleans still inherit their config defaults.
- **Template scopes and class names are kebab-case everywhere.** The spin-buttons and scroll-shadow scopes and the snackbar, toast and input-field class names now follow the kebab-case convention, so generated classes and `pt` keys change. Custom CSS or `pt` configs targeting the old names must update.

Migration:

- Scope `spinButtons` → `spin-buttons` (`.jig-spinButtons-*` → `.jig-spin-buttons-*`).
- Scope `scrollShadow` → `scroll-shadow` (`.jig-scrollShadow-*` → `.jig-scroll-shadow-*`).
- Snackbar: `defaultHeader` → `default-header`, `defaultHeaderText` → `default-header-text`, `defaultContent` → `default-content`, `progressBar` → `progress-bar` (keyframes `jig-snackbar-progressBar` → `jig-snackbar-progress-bar`), `closeButton` → `close-button`.
- Toast: `defaultHeader` → `default-header`, `defaultHeaderText` → `default-header-text`, `defaultContent` → `default-content`.
- Input field: `labelKind-*` → `label-kind-*` (e.g. `.jig-input-field-labelKind-on` → `.jig-input-field-label-kind-on`).
- Playwright: `themeClasses()` keys for the classes above follow the new names (e.g. `classes['default-header']`).
- **`jig-select` now announces the highlighted option to screen readers.** The focused combobox (trigger, editable input or projected `jigInput`) points `aria-activedescendant` at the option the arrow keys highlight; before, the attribute sat only on the unfocused listbox, so screen readers stayed silent while navigating.
- **Theme styles, tokens and focus rings line up across themes.** Each theme has one focus-ring helper in `base/focus.ts`, used by every part that draws a ring: Nova's `controlRing` (now with an optional color, also used by the button), Shade's `focusRingStyles`/`focusRing`, and a new Material `focusRing`. Shade and Material gain a `size.height.control` token that fields, buttons and OTP boxes share, Material gains a `backdrop` token part for dialog and drawer, and Shade gains `color.info`/`success`/`warning` for hint and state. Hardcoded transition durations now use the `anim.time.*` tokens, and Material's badge and stepper use contrast tokens instead of `#fff`. Gaps are filled: Material's indeterminate checkbox, Shade's table row actions, skeleton and error rows, mask-input separators, disabled tag-input tags, and Nova's tree toggle icon. Controls now apply theme classes that were styled but never set: dialog `close-button`, filter-field/filter-builder `active-indicator` (a dot while a filter is active), item-view `hidden-separator`, table `row-action-button`, and button `loading` via the new `jigButtonLoading` input (sets `aria-busy`).

Migration:

- Nova: `ring`, `ringTemplate` and `controlRing` moved from `nova/base/field.ts` to `nova/base/focus.ts`. Both are re-exported from `@awdlab/jig-themes/nova/base`, so imports from there are unchanged.
- Shade: `focusRing` is now a function. `${focusRing}` → `${focusRing(v)}`.
- Shade `ShadeSchemeColors` requires `info`, `success` and `warning`.
- Template class names removed because no control applies them: calendar `month` and `months`, table `foot`.

## @awdlab/jig 0.0.13 (2026-11-04)

- **Pressing the `jig-slider` track now moves the value live.** The nearest handle jumps to the pointer on press and follows it until release, where `valueCommit` fires; before, the value only changed on click. The track now reacts to pointer events, so a scripted `click()` on it no longer moves the value, and a click on a thumb bubbles to ancestors as a click on the track already did. The press area is now `2rem` tall, shows a pointer cursor and reaches past the track's ends, overhanging the control by up to `0.5rem` along its long sides unless it is `disabled` or `readonly`.

## @awdlab/jig 0.0.12 (2026-10-26)

- **The table hands sorting, filter UX and row-action anchoring back to the app.**

- `jig-table` gains `sortLocally`: set it to `false` and the header still drives `[(sort)]`, but rows render in the order given — the sort counterpart to `filterLocally`.
- `jigTableFilterableColumn` gains `…AutoApply` (apply / cancel buttons when `false`) and `…AllowMultiple` (a single condition when `false`); both default to `true` as before.
- List filters take `{ label, value }` items besides plain strings, in `jig-filter-field`'s `listOptions` and the table's `…Items`; the label shows, the value matches.
- `JigActionItem.callback` receives the triggering event, from row-action buttons and menu items alike, so an action can anchor a popover to `event.currentTarget`.
- `JigTableModule` now includes `JigTableSortableColumn` and `JigTableFilterableColumn`.
- MCP: `get_control` names each control's real entry point (e.g. `@awdlab/jig/table`) instead of the empty `@awdlab/jig` root, and the PrimeNG migration maps `p-table`, `pSortableColumn`, `p-columnFilter`, `pFrozenColumn` and `p-contextMenu` input by input.

## @awdlab/jig 0.0.11 (2026-10-26)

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

## @awdlab/jig 0.0.10 (2026-10-24)

- **A popover no longer flashes at the top-left of the viewport before it is positioned.** `JigPopover` entered the top layer and only then asked floating-ui for a position, and that first `computePosition` is asynchronous — on a cold open it also waits for the lazily imported `@floating-ui/dom` chunk. For those frames the UA's default placement applied, so the panel was painted, and hit-tested, at the viewport origin before jumping to its anchor. A pointer press aimed at it during the jump landed on the document instead and light-dismissed the popover, which made clicking an option in a freshly opened `jig-select` lose the click and close the list. The wrapper now carries a `wrapper-unpositioned` class until the first position is applied, keeping it laid out — floating-ui still measures it — but neither painted nor clickable. `jigAutofocus` follows the same rule: it now waits for a host that is actually rendered (`checkVisibility`) rather than merely laid out, so a menu still focuses its first item on open.
- **Three filter controls, named for what each one lets you configure.** `jig-filter` is now `jig-filter-field`: conditions over one field the host fixes, which is what a table column filter always was. `jig-filter-builder` is new in substance — each condition picks its own property, so a list of users can be filtered by "e-mail contains @gmail.com and role is Admin" — and `jig-filter-bar` composes the builder with a debounced search box, a trigger badged with the active condition count, and removable condition chips. The bar is display-agnostic: put a list box, a tree or your own markup beneath it. `jig-list-box` and `jig-tree` already take the same `items`, `filter` and `filterText` inputs, so one recipe covers both, and the bar's docs carry it.

The vocabulary is consistent across all three: a **property** is what a condition filters on, described by `JigFilterProperty` (`key`, `label`, `dataType`, optional `listOptions` and `selector`); a computed property uses `computedKey` and must supply a `selector`. Keys are checked against the item type via `Extract<AllKeysOfUnion<TData>, string>`, the shape `jig-table` already uses for column keys, so a typo is a compile error rather than a condition that silently matches nothing. `executePropertyFilter`, `readFilterPropertyValue` and `filterPropertyId` ship from `@awdlab/jig/api`, and `JigItemsData` exposes a `JigItem`'s payload type beside the existing `JigItemsValue`.

**Migration.** `jig-filter` → `jig-filter-field` (`JigFilter` → `JigFilterField`, entry point `@awdlab/jig/filter-field`, theme scope `filter-field`, `ThemeTemplate` key `filterField`). The config types (`JigFilterConfig`, `JigFilterConditionConfig`, `JigFilterDataType`, `JigFilterOperatorId`) keep their names, so `jig-table` column filters need only the import path updated. `jig-filter-list-box`, added earlier in this release line, is removed: compose `jig-filter-bar` with whatever you display instead, which avoids a filter-x variant per display type.

**Custom filter templates.** All three controls take a `templateFilter` (or an `<ng-template #filter>`), and `jigTableFilterableColumn` takes a matching `…Template` input, so a column's popover can be a slider, a rating, or a lookup against your own backend. The template replaces the condition rows only — the trigger, the summary and the footer stay, so `autoApply` keeps its Apply and Cancel. It writes an ordinary configuration back through the context's `setValue`, which is what keeps the rest working unchanged: the same matcher filters, the chips still render, the config still serializes for a server. The context carries the configuration as `$implicit`, the `data`, the `dataType` (or `properties` on the builder), `disabled` and `readonly`, and `setValue` / `apply` / `cancel` / `clear` / `close`. `jig-filter-bar` forwards its template to the builder it embeds.
- **Boolean inputs written as bare attributes now work, and a breadcrumb crumb you can click is now one you can reach.** Fifteen inputs — among them `jig-table`'s `virtual`, `striped` and `paginator`, `jig-slider`'s `vertical`, and `checkbox` on the four collection controls — carried no `booleanAttribute` transform, so `<jig-table virtual>` passed `""`, read as false, and the feature silently stayed off; the four tri-state ones keep "unset means derive from `multiple`" through a new `optionalBooleanAttribute`. Breadcrumb crumbs render by capability now — `<a>` with a route, `<button>` with only a callback, `<span>` otherwise — where a callback-only crumb was an anchor without an `href`, neither focusable nor announced as a link. The host gained `role="navigation"`, a name overridable through new `label`/`labelledBy` inputs, and `aria-current="page"` on the last crumb. Slider and rating answer PageUp/PageDown as the APG pattern asks, slider by a new `bigStep`, and neither leaks float drift like `0.30000000000000004` into `aria-valuenow` any more. In the theme engine, `deepSet` descended into the last path segment before assigning, duplicating a level in every theme's colour variable template, and `splitScopableCss` sliced to `i - 1` at index 0, copying a whole CSS block into the scopable half and emitting its leading at-rule twice. Both surfaced on the first run of the tests `@awdlab/jig-themes` had no script for.

**Breaking:** `focussable` is spelled `focusable` on `jig-list-box` and `jig-tree`; `selectable` defaults to `true` on `jig-list-box` as it already did elsewhere; `filterText` is a `model()` on list-box, dropdown-list, tree and select, so the text typed into a select's filter is finally readable. `jig-splitter` takes `storage: { key, kind?, states? }` like table and tree in place of `stateStorage`/`stateKey`/`stateData`, backed by `JigStorage` rather than the removed `registerState`/`loadState`/`saveState`, which threw on every load once a stored entry was truncated; the `registerStorage()` behind all three declares state as named slices and is exported for your own controls. `defaults.splitter.stateStorage` folds into one `defaults.stateStorage` taking a `JigStorageKind` name. `DialogHandle.buttonClicked` is an `OutputRef`, not an rxjs `Observable`, and `transformToJigItems` reports the value type it actually produces, which may surface errors `JigItem`'s `any` defaults were masking.
- **`jigTooltip` keeps an author-set accessible name, and nova placeholders meet AA contrast.**

- `jigTooltip` used to strip any `aria-label`, `aria-labelledby` or `aria-describedby` from its anchor, which left icon buttons with an `aria-label` and a tooltip unnamed. It now only removes the attribute it wrote itself, and stays out of the way when the author set one.
- nova: input and mask-input placeholders and mask separators use `surface.600` to meet WCAG AA contrast, matching the select placeholder.
- **Calendar month navigation no longer snaps back when the host rebinds an equal date.** `JigCalendar` derived its displayed year and month from the bound `value` through a `linkedSignal`, which discards anything written with `.set()` as soon as its source notifies — and a host binding `[value]="parseRawDate(raw)"` hands over a freshly constructed `Date` on every change detection pass. Angular compares inputs with `Object.is`, so a new object always counted as a change, and the previous/next month buttons were undone on the very next pass: the user clicked and nothing moved. `JigFilterField`'s date editor binds exactly that way, so its calendar could not be navigated at all once a date was set. The view month now keys on the value's actual year and month rather than on object identity, so an equal `Date` leaves the user's navigation alone while a genuinely different month still moves the view. Hosts that bind a stable signal were never affected.
- **An app can add kinds and colors of its own, and remove ones its theme ships, from a single declaration.** `customizeKinds` and `customizeColors` derive the lists from the active theme; the same object feeds the `JigCustomTypes` augmentation and the new `theme.kinds` / `theme.colors` / `theme.defaults` config fields, so the typed union and the runtime list that drives defaults and enumeration cannot drift apart. `remove` is typed against the theme's own values, controls the customization omits keep falling back to whichever theme is active, and a default the app removed is dropped with a warning instead of being emitted as a banned class. `ThemeKind<Control>` and `ThemeColor` expose a theme's values for apps that only want the types. `createTheme` now keeps its `COLORS` parameter in its return type, which `customizeColors` needs in order to read a theme's colors.
- **Attribute filter keys are checked against the item type instead of being plain strings.** `JigFilterProperty` took its `key` as `string`, so a typo produced a condition that matched nothing at runtime with no sign anything was wrong. The key is now `Extract<AllKeysOfUnion<TData>, string>`, the same shape `jig-table` already uses for its column keys, and falls back to `string` when the payload type is unknown or the generic is left unspecified. An attribute that is computed rather than read from a property uses `computedKey` instead of `key` and must supply a `selector`. The two are separate fields on purpose: if both kinds shared `key`, its type would widen to `string` and an editor could no longer complete the item's own property names. They are mutually exclusive, so an attribute is identified one way or the other. A `selector` remains available alongside `key` for the case where a known property is read some other way — a nested or normalised value — with the key still naming the attribute. A type-level test pins all of this. `JigFilterProperty` gained a second parameter for the payload, because `jig-filter-bar` holds `JigItem`s whose keys index `item.data`: the selector still receives the item while the key is checked against `JigFilterProperty<Item, Person>`. The new `JigItemsData` exposes that payload type beside the existing `JigItemsValue`, resolving a group to its children's payload. A condition's `attribute` in the emitted configuration stays a `string`, since it must carry a computed attribute's identifier and survive a round trip through a server.

## @awdlab/jig 0.0.9 (2026-10-23)

- **Reduced motion no longer starts transitions on properties that never had one.** The `respectReducedMotion` stylesheet collapsed `transition-duration` to `0.01ms`, but `transition-property` defaults to `all`, so every animatable property inside a control gained a transition — font sizes, paddings and colors included. A `getComputedStyle` read taken right after a state or theme change then returned the outgoing value, and overlays spent an extra frame in their closing phase while the phantom transitions settled. The duration is now a flat `0s`, matching what `disableAnimations` has always done. `animation-duration` is unchanged at `0.01ms`, so keyframe animations still run and `animationend` still fires — the `-leave` animations that `JigBase` and the overlay lifecycle wait on are untouched.
- **The table column filter trigger is translated and can be named per column.** `jigTableFilterableColumn` hardcoded the English string `Filter` as the accessible name of its icon button, so every locale announced it in English and apps had no way to replace it. The label now comes from the new `table.filter` translation key (`Filter` / `Filtern`) and follows language switches, and the new `jigTableFilterableColumnLabel` input overrides it per column for names like `Filter by name`.
- **Filters take a per-column operator list and a default operator.** `jig-filter` gains `operators`, which narrows and orders the operators offered for the current `dataType` (unsupported ids are ignored), and `defaultOperator`, the operator a new condition starts with. `jigTableFilterableColumn` passes both through as `jigTableFilterableColumnOperators` and `jigTableFilterableColumnDefaultOperator`, so a column no longer has to take the full operator set its data type implies.
- **`jig-table` takes a `sortClearable` input, so sorting can be two-state.** Clicking a sortable header always cycled ascending → descending → unsorted, and nothing let an app drop that third step — a table whose rows must always be in a defined order had no way to express it. Set `sortClearable` to `false` and the header toggles between ascending and descending only. It defaults to `true`, so the existing three-state cycle is unchanged.
- **Row action buttons carry `data-testid` like every other control.** The action button template — the one behind both the inline row action bar and the row context menu — rendered the `testId` of an action as `data-test-id`, so Playwright's `getByTestId` never matched a row action while it matched every other control. The attribute is now `data-testid`; `JigTableHarness.rowAction()` looks for the new spelling.
- **Default icon imports carry their `.js` extension, so jig resolves under plain Node ESM.** `withDefaultIcons()` imported `@iconify/icons-tabler/alert-circle` and its 22 siblings without an extension. That package has no `exports` map, so bundlers filled the extension in themselves while Node ESM applied legacy subpath resolution and threw `ERR_MODULE_NOT_FOUND` — consumers running Vitest hit it the moment jig was left unbundled, and had to add it to `server.deps.inline` to get a suite running. Every specifier now ends in `.js`, which bundlers and Node both resolve. The docs demos and the icons guide were updated alongside, so copied snippets carry the extension too.
- **jig no longer relabels `<html lang>`.** `I18n` started at a hardcoded `en` and wrote the active tag back to `document.documentElement.lang`, so a `<html lang="de">` app was silently relabelled `en` the moment a control was rendered — and the write-back could only be turned off by subclassing the service, because the underlying flag is `protected readonly`. The initial language is now read from `<html lang>`, falling back to `en` when the document declares none, so startup never changes the attribute. Keeping it in sync with later `setLanguage()` calls stays on — screen readers rely on it for pronunciation — and is now a plain config option: `syncDocumentLang: false` turns it off for apps that own the attribute themselves. `language` sets the initial tag outright, with `null` for the browser's preference.
- **`jig-table` takes `[filterLocally]="false"`, so a server-filtered table keeps its column filter UI.** `jigTableFilterableColumn` wrote the chosen config into `[(filters)]` and the table then always ran `filterRows()` over `rows` — correct for in-memory data, wrong once the server had already filtered, and there was no way to opt out short of switching to `dataSource` (which also takes over paging and sorting, and refuses `groupBy`) or rebuilding the header filters by hand. With `filterLocally` off the header controls still drive `[(filters)]`, the table renders `rows` as given, and client-side sorting, paging and grouping keep working over whatever you fetch. Lazy mode is unaffected — a `dataSource` still delegates filtering to the loader. The per-column filter popover no longer filters its own copy of the data either, since the table owns that step.
- **`jig-filter` offers a `notContains` operator for string filters.** The string operator set was missing the negated counterpart of `contains`, which every comparable grid ships. `notContains` is now part of `JigFilterOperatorId`, is evaluated by `executeFilter` for the `string` and `list` data types, and appears in the operator dropdown as "Does not contain" / "Enthält nicht". Values that are empty pass the condition, matching the behaviour of the other negated operators.
- **Table header cells keep custom content out of the sort button.** `jigTableTh` used to rebuild the header cell after render — every child was moved into the `cell-text` span, which a sortable column then turned into a `role="button"`, and only the first element carrying the `filter-control` class was pulled back out. Anything else a consumer put in the header, a column menu button included, ended up nested inside the sort button, and Angular-managed nodes were relocated behind its back. The cell is now a component that projects its content: the label goes into `cell-text`, while `button`, `a` and anything marked `jigTableThAction` render next to it. Sorting and column reordering no longer fire for clicks that start on an interactive header child, so those controls keep their own clicks. The resize handle is part of the template now and is simply not rendered on columns that have none, instead of being hidden with `display: none`.
- **The table persists its state across reloads.** `jig-table` gains a `storage` input with the same shape the tree already uses — `{ key, kind?, states? }`, backed by `JigStorage` and defaulting to `localstorage`. Everything the user can change is restored on the next mount: `sort`, `filters`, `columnOrder`, `columnSizes`, `selection`, `expandedGroups` and `page` (index + size). `states` narrows that to a subset. Column widths are keyed by column id and applied as header cells register, so they survive a reorder; widths are written once a resize drag ends rather than on every frame. The paginator's page index and size are now two-way bound inside the table so they can be restored.
- **A chip's remove button can now be named per chip.** Its `aria-label` came from the global `chip_close` translation, so every chip in a group announced the same "Remove" and a screen reader user could not tell which one a button belonged to. The new `labelClose` input overrides that name per chip — `[labelClose]="'Remove filter ' + filter.name"` — and falls back to the translation when unset, so existing chips are unchanged.
- **`jig-table` has a loading state without a data source.** Skeleton rows, the `loading` theme class and `aria-busy` were reachable only through the lazy load status, which only `dataSource` ever sets — a client-side table fetching its own rows had no loading state at all, so every consumer wrapped the table in its own spinner overlay. The new `loading` input drives the same path: while it is set the body is replaced by skeleton rows (or an `<ng-template #loading>`), the grid reports `aria-busy`, and the theme gets its `loading` class. Lazy mode is unchanged — with `dataSource` the table still tracks this itself, and infinite scroll keeps the rows it already loaded while skeletons trail them.
- **Date filters no longer shift by a day west of UTC.** `JigFilterField` writes a date-only value as `YYYY-MM-DD`, but every place that read it back used `new Date('YYYY-MM-DD')`, which the language parses as UTC midnight. In any zone behind UTC that landed on the previous local day: a reopened filter showed the day before, and `executeFilter` matched the wrong day without any visible sign. A shared `parseFilterRawDate()` now reads a bare `YYYY-MM-DD` as local midnight and backs all three readers — the calendar round-trip in the control, `parseFilterRawValue()` and the internal `asDateMs()`. `dateTime` values carry a time (`…T08:30`) and were already parsed as local time, so they are unchanged. The `date` data type now also compares whole local days rather than exact timestamps, so `isEqual` matches any time on the selected day and the range operators include it; `dateTime` still compares the exact instant.
- **`provideJigControls()` and `provideJigConfig()` now return `EnvironmentProviders`, so using them in a component's `providers` is a compile error instead of a runtime NG0207.** Both wrapped a `provideAppInitializer(...)` but were typed as plain `Provider` / `(Provider | EnvironmentProviders)[]`, which let them type-check anywhere providers are accepted — the failure only surfaced when Angular hit the environment-only initializer at runtime. They are now built with `makeEnvironmentProviders()` and belong in `ApplicationConfig.providers`, `bootstrapApplication`, a route's `providers`, or `TestBed.configureTestingModule({ providers })`. Spreading the result (`...provideJigControls()`) no longer type-checks; pass it as a single entry.

Release times are Central European Time (CET/CEST), the project's local time zone.

## @awdlab/jig 0.0.8 (2026-10-22 00:55 CEST)

### Breaking

- `ValueControlBase.invalidState` and `JigInput.invalidState` are public; they were protected.
- `jig-input-field` no longer infers invalid state from a plain `<input>`. Bind `[invalid]` for controls that are not jig controls.

### Fixed

- `styleScope` actually scopes the generated CSS. `applyTheme()` passed a `scope` key while the generators read `styleScope`, so every rule fell back to `:root`.
- A scoped theme matches dark mode on an ancestor (`:root.dark &`), and a top-level `@media` block is emitted inside the scope selector.
- SSR and the client no longer hand out the same auto-generated element id — the counter crosses the boundary via `TransferState`.
- Injected `<style>` elements carry Angular's `CSP_NONCE`, and style text is written with `textContent` instead of `innerHTML`.
- `jig-input-field` reads invalid state from the projected control instead of guessing it with `:has(.ng-invalid.ng-touched)` selectors.

### Added

- [Security guide](https://jig.awdlab.dev/guides/security): CSP, Trusted Types, icon trust, passthrough attributes, persisted state.

## @awdlab/jig 0.0.7 (2026-10-21 19:25 CEST)

### Fixed

- Validator directives on jig controls work again under `ngModel`, `[formControl]` and `formControlName` ([angular/angular#69756](https://github.com/angular/angular/issues/69756)). A static `required` next to `[formControl]` is still disabled by Angular — use `Validators.required`.
- `jigInput` reports `aria-invalid` under reactive and template-driven forms.
- An invalid `<form>` no longer paints every field inside it red; a field reflects only its own control.

## @awdlab/jig 0.0.6 (2026-10-21 07:45 CEST)

### Fixed

- A pre-filled reactive or template-driven value no longer disappears from `jigInput`. The directive's element sync overwrote what `DefaultValueAccessor` had just written, so edit forms rendered blank.

### Changed

- Angular 22.1 → 22.2.3 across the catalog; `@ngneers/signal-translate` peer widened to `^22`. No migrations to run.

## @awdlab/jig 0.0.5 (2026-08-24 23:47 CEST)

### Fixed

- `@awdlab/jig-themes` and `@awdlab/jig-custom-types` are installable again — both shipped two manifests and neither resolved.
- Import specifiers are emitted correctly at the source (`module: nodenext` plus explicit `.js`), replacing the post-build rewrite script.
- `@awdlab/jig` packs from `dist/` with a single manifest.

No API surface changed.

## @awdlab/jig 0.0.4 (2026-08-17 23:36 CEST)

- Release tooling only (release-note restore). No library changes.

## @awdlab/jig 0.0.3 (2026-08-17 22:53 CEST)

- Release tooling only (changesets restored, GitHub releases enabled). No library changes.

## @awdlab/jig 0.0.2 (2026-08-17 22:07 CEST)

- Release pipeline fixes (resume mode). No library changes.

## @awdlab/jig 0.0.1 (2026-08-13 23:22 CEST)

First stable release.

### Breaking

- `JigPassthrough<'select'>` changed shape — the popover and list box moved behind the extracted dropdown:

  ```diff
  -const pt: JigPassthrough<'select'> = { 'popover-content': { … } };
  +const pt: JigPassthrough<'select'> = { dropdown: { content: { … } } };
  ```

  `JigSelectHarness` keeps `listBox` and `popoverContent` as forwarding getters, so e2e tests need no change.

### Added

- `jig-tag-input` — typed string tags with `delimiters`, suggestions, `maxTags` / `minTagLength` / `maxTagLength` / `allowDuplicates`, a `rejected` output and the `tagCount` / `tagLength` validators.
- `jig-dropdown-list` — the anchored popover around `jig-list-box`, extracted from `jig-select` and shared with tag-input.
- `jig-skeleton` — `rect` / `circle` placeholder sized through `--jig-skeleton-*`; `jig-table` loading rows now use it.
- `jig-meter` — stacked bar plus legend, with `total`, per-item colors and icons, `vertical` mode and a templateable legend row.
- `jig-toolbar` — groups controls into one roving-focus tab stop.
- Right-to-left support: set `dir` anywhere and layout, keyboard navigation and pointer maths mirror. New `isRtl()`, `inlineArrowStep()`, `notifyDirectionChanged()` and `onDirectionChange()` in `@awdlab/jig/api/ng`.
- `jig-slider` range mode — `range` makes the value a `[start, end]` tuple, `minRangeDistance` sets the smallest gap, and `valueCommit` fires once an interaction settles.
- `jig-input-field` can mark a required control's label with an asterisk (`showRequiredMarker`, or `defaults.inputField.showRequiredMarker`); value controls expose `requiredState`.
- Per-control validation messages: `<scope>.errors.<key>` wins over the shared `errors.<key>`.
- `rovingDisabled` on `jigRovingGroup`, `loading` on `jig-list-box`, and `disabled` / `readonly` / `invalid` theme classes on `jig-mask-input`.

### Fixed

- One shared open/close lifecycle for every overlay. Dialog keeps lazy content mounted until the exit animation ends, a cancelled animation no longer strands dialog or tooltip half-closed, and `closed` / `closing` cannot fire after the host is destroyed.
- Closed overlays are no longer top-layer elements, so password managers stop reading a page of jig controls as top-layer hijacking. Toast and snackbar regions enter the top layer only while they hold items.
- Roving focus only claims elements that can take focus — a decorative `jig-icon` no longer adds a phantom tab stop, and a `jig-select` inside `jig-input-field` or `jig-toolbar` is reached by the arrow keys.
- `jig-hint` collapses through a `root-collapsed` theme class instead of an inline `display: none`, keeping field layout stable.
- Angular peers publish as `^22.0.5` instead of the exact catalog pin, so consumers on a later Angular patch no longer hit a peer conflict.
- `customTranslations` languages are selectable — they were registered but never added to `availableLanguages`.
- Translation loading is tracked with `PendingTasks`, so SSR waits for the locale instead of serializing raw key paths.
- Every public directive carries `@category`, so it appears in the generated API tables and the MCP knowledge pack.

## @awdlab/jig 0.0.1-next.6 (2026-08-08 01:35 CEST)

### Breaking

- Bindings that leaned on the old `unknown` may stop compiling. `[kind]="null"` is the common one — the input accepts `undefined`, not `null`.

### Fixed

- `kind` and `color` resolve to the active theme's literal unions again. `CustomKind` / `CustomColor` collapsed to `unknown` without an augmentation, and the augmentations themselves were unreachable; each theme now ships a `typed.d.ts` barrel that references them.

### Added

- `@awdlab/jig-themes/<theme>/untyped` for apps that load more than one theme — two `JigThemeTypes` augmentations clash, so the extra themes opt out.

## @awdlab/jig 0.0.1-next.5 (2026-08-07 22:32 CEST)

### Fixed

- WCAG 2.2 AA: inline icon buttons hold a 24×24px minimum target size, and every muted `color:` in nova moves one shade darker (3.85:1 → 5.47:1 or better).
- Virtualized `role="listbox"` / `role="tree"` hosts own their scroll port. `JigListBox.pageSize()` measures the host, so `PageDown` no longer jumps to the end, and stuck group headers keep the gap to the container border.
- `jig-scroller` emits a `tabindex` only when `focusable`.
- `JigBadge`, `JigScrollShadow` and `JigKeyboardShortcut` were missing `@category`, so their API tables rendered empty (65 controls in the MCP pack, up from 62).

### Changed

- The axe helper scans `wcag22aa` with `color-contrast` enabled; only `region` stays disabled.
- `@awdlab/jig-mcp` migration maps cover the newer controls (rating, color-picker, stepper, OTP, scroller, inplace-editor, keyboard).

## @awdlab/jig 0.0.1-next.4 (2026-08-07 16:03 CEST)

### Fixed

- A control that renders already open no longer hides its own content. `jig-control-initializing` now lifts in the `write` phase, so `autofocus` inside a dialog opened with `open="true"` is honoured.
- `[jigMovable]` and `[jigResizable]` end an interaction on `pointercancel`, not just `pointerup`, so touch scrolling no longer leaves a drag running.
- `[jigResizable]` stops observing size and ignores pointer presses while its binding is falsy.

## @awdlab/jig 0.0.1-next.3 (2026-08-07 01:43 CEST)

### Breaking

- `JigActionButtonConfig.action` widens to `(event?: PointerEvent) => void`. This is **not** a compile error — audit your callbacks and change unconditional `event.foo` access to `event?.foo`, or the call throws when the action runs from a shortcut.

### Added

- `@awdlab/jig/kbd`: `jig-kbd`, `[jigKeyboardShortcut]` and the Angular-free helpers `parseShortcut`, `matchesShortcut`, `formatShortcut`, `ariaKeyShortcuts`, `closestShortcutScope`. `mod` renders ⌘ on macOS, ⌃ elsewhere.
- `@awdlab/jig/command`: `jig-command`, a command palette with grouped items, per-command shortcuts, `route` navigation and templates for items, groups and the empty state (en/de translations, all four themes).
- `shortcut` on `JigActionButtonConfig` and `JigActionItem`; `jig-dialog` is itself a shortcut scope.
- `jig-dialog` gains `closeButton` (default `true`) and `label`; the header and footer are dropped when nothing fills them.
- `jig-list-box` gains `separator`, plus `Home` / `End` / `PageDown` / `PageUp`.
- `backdrop` theme part in nova and shade — modal dialog and drawer backdrops blur what sits behind them.

### Changed

- Nova theme redesign.

## @awdlab/jig 0.0.1-next.2 (2026-07-28 00:45 CEST)

### Fixed

- Validity state fixes and assorted smaller issues.

## @awdlab/jig 0.0.1-next.1 (2026-07-20 21:47 CEST)

### Added

- `jig-otp` — single-character cells with keyboard navigation, paste distribution, `mask` / `integerOnly` / `length` and a `(completed)` output. Base/nova/shade theme parts and `JigOtpHarness` included.

## @awdlab/jig 0.0.1-next.0 (2026-07-17 01:31 CEST)

- First prerelease: release readiness set up.
