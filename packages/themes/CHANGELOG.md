# Changelog

## @awdlab/jig-themes 0.0.17 (2027-01-01)

- **Planner: `swipe` now works in every view, not just the month.** Days, weeks, years and the agenda follow the finger and slide with the header's buttons, too. Paging keeps the hours in view. A week wider than the planner scrolls sideways first and pages at its edge; `jig-swipe-view` does the same for any content that scrolls sideways.

## @awdlab/jig-themes 0.0.16 (2026-12-30)

- **The calendar tells screen readers about its popup.** The calendar icon now sits in a named button, which is a tab stop after the input, and says whether the popup is open. The popup is a dialog with a name. `Alt+ArrowDown` opens it from the field, and `Enter` no longer opens it while the calendar is readonly. Custom languages can translate the new key `calendar.selectDate`.
- **Drawers can stay at their edge on phones and follow the height of their content.** New `fullscreen` input on `jig-drawer`: `'auto'` (default, as before) fills the screen on compact viewports, `true` always, `false` never. Change the default for all drawers with `provideJigControls({ defaults: { drawer: { fullscreen: false } } })`. With `size="auto"`, a drawer at the top or bottom is as high as its content, up to 90% of the viewport.

## @awdlab/jig-themes 0.0.15 (2026-12-27)

- **Buttons grow when their label wraps.** The control height is now a minimum instead of a fixed height, so a label on two or three lines stays inside the button. Buttons with one line and icon buttons look the same as before. If you set a smaller `height` on a button in your own CSS, set `min-height` as well.
- **The calendar fits narrow screens and large font sizes.** It no longer keeps a minimum width of 300px: the days shrink with the container and the year moves to a second row when there is no room, so a 320px wide screen or a text size of 200% cuts nothing off. With enough space its layout is the same as before.
- **Dialogs keep their buttons on narrow screens and only scroll their content.** With a large font size the footer buttons now wrap and a long title breaks, so the cancel and close buttons stay on the screen; the title of a drawer does the same. Absolutely positioned elements in long content, such as visually hidden text, no longer make the whole dialog scroll into an empty area. They are now positioned relative to the content of the dialog instead of the dialog.
- **Lists, trees and date fields show their active part in forced colours.** With a Windows contrast theme, the highlighted option of a list box, select, tag input, command palette or tree now has an outline, the selected one uses the system highlight colour, and so does the active section of a mask, date or time field. All built-in themes are covered.
- **The focus rings of the material theme are easier to see.** They are now solid instead of half transparent and reach a contrast of 3 against the page.
- **Inactive tabs in the material theme use the theme's text color.** They had the browser's default button color, which differs between browsers.
- **The focused menu item has a visible ring, and long labels start-align.** Moving through a menu with the keyboard was only shown by a faint tint; the tint stays and an inset ring is added in nova, shade and material. Labels that wrap are no longer centred.
- **Accordion headers, tabs, menu items and more use the font of the page without a CSS reset.** Their native buttons fell back to the browser's default, such as Arial 13px. The same applies to stepper steps, breadcrumb items, calendar days and the inplace display. Apps with a reset that sets `font: inherit` on buttons see no change.
- **Planner: layout fixes in all views.** The "+N more" list scrolls instead of squashing its rows and stays inside narrow screens. The month adjusts its rows when its height changes and when it is printed, and fills the planner with `swipe` on. A timed event shorter than 24 hours that runs past midnight is shown on its start day, with its time. In the day and week views, large hour labels widen the gutter instead of being cut off, events over several days keep their title in view, and a sideways swipe no longer goes back in the browser history while the grid has nothing to scroll sideways.
- **Planner: more is said to screen readers.** Items describe the keys that move, resize and tick them. "+N more" says whether its list is open, and the list is a dialog that takes the focus and gives it back; its rows and the button are at least 24px high. A range selected with the keyboard is announced. "Moved" and "resized" are announced once `items` has the change, and "Change cancelled" when it does not arrive.
- **Recurrence input: the popup fits into a low window and scrolls.** Before, a part of it was cut off, for example at 200% zoom.
- **Recurrence input: correct units for an interval of 1, and years in the preview.** The panel reads "Every 1 week" instead of "Every 1 weeks" (German: "Jede 1 Woche"), and the unit select follows the interval. The preview shows the year once one of its dates is not in the current year; longer dates wrap instead of widening the panel. **If you supply your own translations:** `recurrenceInput.unit` and `recurrenceInput.everyLabel` changed shape to `{ one: { hourly, daily, weekly, monthly, yearly }, other: { … } }`, where `one` is used for an interval of 1.
- **A switch that is off is now easy to see in nova and shade.** The track is darker and reaches the 3:1 contrast to the page that WCAG asks for, in light and dark mode. In dark mode the thumb is light instead of nearly black, and read-only switches have a greyer thumb. In nova, invalid switches use a stronger red. The material theme is unchanged.
- **Tag input: the tags of a disabled field look disabled.** The themes had the style, but it never applied.
- **The shade and material themes now reach a text contrast of 4.5.** Muted text in light shade is slightly darker. In material, filled buttons pick black or white text where the theme's own text colors are too weak and change to the next palette shade on hover, focus and press, and toggle buttons are easier to read.
- **Themes built from single parts no longer bundle every base part.** Each nova, shade and material part imports only its own base part, so one part costs about 15 kB instead of 145 kB (raw). Importing `KINDS` or `COLORS` no longer adds the whole theme either.

## @awdlab/jig-themes 0.0.14 (2026-12-23)

- **Themes now set `box-sizing: border-box` globally.** Controls keep their size in apps without a CSS reset; until now list items, calendar, table, tabs, switch and others grew by their padding and border. If your app has no such reset, your own elements switch to `border-box` too, so elements with a fixed size plus padding or a border get smaller. The rule has no specificity, so any `box-sizing` in your own unlayered CSS still wins. With a `styleScope`, it only applies inside that scope.
- **Disabled calendar days are the weakest in the grid.** In nova and material, days that cannot be chosen were darker than the selectable days of the next month. Disabled days now use a weaker colour and a line through the number, and days of other months a stronger colour that meets the 4.5:1 contrast. The shade theme is unchanged.
- **Angular 22.3 refresh; the angular#69756 workaround is gone.** Angular peers now publish as `^22.3.4`, and `tslib` moves to `^2.9.1`. Angular 22.3 attaches validator directives (`required`, `minlength`, custom `NG_VALIDATORS`) to `FormValueControl` hosts under `ngModel`, `[formControl]` and `formControlName` itself, so jig's own merge, `injectNgControlValidators()` from `@awdlab/jig/base`, is removed. A directive validator removed on destroy now leaves the control's `errors` as they are until its next validation, the same as Angular's CVA path. `@awdlab/jig` is now built with Angular's library builder (`@angular/build:library`) instead of the deprecated ng-packagr: the entry points, bundles and exports are unchanged; `package.json` gains `main` and `types`, and declaration files reference shared types from sibling entry bundles instead of inlining them.
- **Dialog keeps its header and footer in place for directly projected content.** Content placed straight inside `<jig-dialog>` now sits in the same scrolling content box as `<ng-template #content>`. Loose elements inside it follow normal document flow instead of being stacked as flex items of the dialog.
- **Dialog applies `size.height`.** `[size]="{ height: '500px' }"` was ignored; it now sets the height of the dialog like the other `size` values. In a dialog taller than its content, the footer now sits at the bottom edge.
- **Selected and focused states are visible in forced colours mode (Windows contrast themes).** The switch, menu, calendar, toggle button, select button and tabs showed their state only through backgrounds and shadows, which that mode removes. They now use the system colours for it in every built-in theme, and input fields and OTP cells no longer all look focused.
- **`jig-input-field` no longer presses buttons inside it.** A click on a button, link, input or editable text in the field is left to that element, so removing a tag removes one tag and a click into an editor only places the cursor. A click on the empty area moves the focus. Content that isn't a jig control, such as a custom `role="button"`, is now focused by it instead of clicked. A `jig-editor` in a field is now its control: the label names and focuses the text, and the field shows its invalid state and required marker.

With `labelKind` `in` or `floatIn`, scrolled textarea text no longer runs through the label. The field also keeps its size in apps without a global `border-box` reset.
- **Menu items can be checked or current.** A `MenuItem` takes `checked` and `type: 'radio' | 'checkbox'`: it is announced as `menuitemradio` or `menuitemcheckbox` with `aria-checked`, and shows a check mark (`iconChecked` replaces it). An item whose `route` is the current page gets `aria-current="page"` and bold text. Custom icon registries passed to `withCustomIcons()` need the new `menu-checked` key.
- **Text of filled nova buttons stays readable on hover and press.** The label kept the color picked for the resting shade and dropped as low as 2.06:1. It now switches between dark and light with the background, as do the selected calendar day and the current page of the paginator. The error color moves slightly (`#ed1612` to `#f2140d`) so that its label reaches 4.5:1 at rest too.
- **nova's focus ring is a solid 2px line in the text color.** The translucent ring reached only 1.15:1 to 2.85:1 against the page. Every nova control now gets a near-black ring on light and a near-white ring on dark; the rating shows one ring around all symbols instead of one per symbol. Input fields keep their colored border and soft ring. For custom themes built on nova: `controlRing` now returns the whole outline value and takes no color.
- **The planner's month view can be swiped (#164).** With `swipe="full"` or `swipe="grid"` the neighbouring month follows the finger, and `step()` slides to it. `grid` leaves out the neighbour's items until it has come to rest, which is cheaper with many items. The movement is set with `--jig-planner-swipe-duration` and `--jig-planner-swipe-easing`.
- **Select button is exposed as a radio group instead of a group of switches.** The group has `role="radiogroup"` and each option `role="radio"`, and arrow keys, Home and End now select as they move. With `allowUnselect` the options are buttons with `aria-pressed`, arrow keys only move focus, and clicking the selected option now really clears the value to `null` (it only looked unselected before). Tests that look up options with `role="switch"` need the new roles. Custom themes that style a read-only toggle button by `[aria-readonly='true']` should use `[data-readonly]`.
- **Snackbar buttons are readable and show their focus on the dark snackbar.** `text` and `link` actions (and material's outlined `secondary`) used the text color made for the page, down to 2.08:1 in nova, and the focus ring of all snackbar buttons reached only 1.28:1. Both now use the snackbar's light text color in the nova, shade and material themes, so the `color` of a `text` or `link` action no longer tints its label there.
- **Snackbar action labels stay on one line.** When the text and the actions do not fit beside each other, the actions move below the text instead of wrapping their labels out of the buttons. `JigSnackbarHarness` gains an `actions` locator.
- **Snackbars use the available window width before their text wraps.** On narrow screens the snackbar host was limited to half of the window. It now grows up to `35rem` or the window width minus a gap on each side, in the nova, shade and material themes.
- **New `jig-swipe-view` (beta): swipe through your own pages.** One template renders a numbered row of pages, and the neighbouring page follows the finger. It has `min`, `max` and `loop`, `step()` for buttons, and a `state` per page so expensive content can wait until the page is at rest. The planner's month view now uses it; its API and behaviour stay the same.
- **Scrolling a page by touch no longer operates the control under the finger.** A swipe that starts on a `jig-radio`, a `jig-slider`, `jig-spin-buttons` or a `jig-mask-input` used to select, move, step or focus it; now only a tap does. The page also scrolls when the swipe starts on a slider (across its track) or a spin button. `jigRovingItem` activates on `click` instead of `pointerdown`, and `jigDrag` leaves scrolling to the browser on hosts with a `pan-x` or `pan-y` `touch-action`.

## @awdlab/jig-themes 0.0.13 (2026-12-20)

- **Breaking: install only `@awdlab/jig`.** The planner, editor and chart ship inside it as `@awdlab/jig/planner`, `@awdlab/jig/editor` and `@awdlab/jig/chart`; their libraries (`@tiptap/*` and `@iconify/icons-tabler` for the editor, `chart.js`, `temporal-polyfill`) are optional peers you add only when you import them. The themes and type contracts are re-exported as `@awdlab/jig/themes/*` (the complex controls' parts sit next to each theme, e.g. `@awdlab/jig/themes/nova/planner`, and are added with `nova.with(novaPlanner)`) and `@awdlab/jig/custom-types`; `@awdlab/jig-themes` and `@awdlab/jig-custom-types` are now regular dependencies of `@awdlab/jig`. `@awdlab/jig-playwright` resolves theme templates through `@awdlab/jig`, and the MCP server serves the new import paths.

Migration: remove `@awdlab/jig-themes` and `@awdlab/jig-custom-types` from your dependencies, then rewrite imports and `declare module` targets — `@awdlab/jig-themes/…` becomes `@awdlab/jig/themes/…` and `@awdlab/jig-custom-types` becomes `@awdlab/jig/custom-types`. A file that augments `@awdlab/jig/custom-types` must also import it (`import type {} from '@awdlab/jig/custom-types';`), or TypeScript reports `Invalid module name in augmentation`.
- **Dialogs go fullscreen on phones.** New `fullscreen` input on `jig-dialog` (and `DialogConfig`): `'auto'` (default) fills the screen on viewports narrower or shorter than 600px, `true` always, `false` never. A fullscreen dialog opens as a modal, ignores `size`, `movable` and `resizable`, and slides up from the bottom in every theme. **Behaviour change:** existing dialogs now open fullscreen on phones; set `fullscreen="false"` to keep the floating look. With `closeButton=false`, provide your own way to close it — phones have no Escape key and there is no backdrop to tap. The compact-viewport check now uses a media query (`Platform.isCompactViewport`) instead of the page body's size, so drawers no longer go fullscreen on desktop pages with little content. `JigMovable` and `JigResizable` gain `reset()`, re-enabling `jigMovable` no longer replays the last drag, and `limitToViewport` clamps to the viewport instead of the page content, so a movable dialog on a short page no longer jumps to the top. `jigResizable` likewise clamps a resize to the viewport instead of the page body, whose height can be 0. A modal dialog's light dismiss now needs the press to start on the backdrop too, so a drag or text selection released outside no longer closes it. The Playwright `JigDialogHarness` gains `expectFullscreen()`.
- **`jig-select` takes a `#footer` template (`templateFooter`) shown below the options inside the dropdown.** It is for an action that is no option, such as "Add tag…": it gets no checkbox and is not selectable. `jig-dropdown-list` projects content marked `dropdownFooter` below its list, in the new `footer` theme class (hidden when empty).
- **New `@awdlab/jig/planner` control.** `jig-planner` shows events and tasks from several calendars in day, week, month, year and agenda views, with drag, resize, create and keyboard editing that only emits the proposed change. Custom item types register their own templates with `jigPlannerItemType`, and `providePlanner(…)` features transform items, guard edits and draw decorations such as working hours. `jig-planner-header` adds the navigation. Its strings live in jig's `I18n` under the `planner` key (English and German). Its styles are added with `nova.with(novaPlanner)` (also `shadePlanner`, `materialPlanner`). `ThemeTemplate` in `@awdlab/jig-themes` is now an interface, so packages can register their own controls. `@awdlab/jig-playwright` gains `JigPlannerHarness` and `JigPlannerHeaderHarness`.
- **New `jig-recurrence-input` control with RRULE helpers.** Edit a repeating date as a field with a popover or inline, with a `Temporal`-based value. `toRRule`, `parseRRule`, `expandRecurrence` and `describeRecurrence` are exported alongside the control. Monthly and yearly rules support Outlook-style patterns such as the last weekday or the second Sunday of May. The icon registry gains a required `recurrence-trigger` key, so consumers supplying a full custom `JIG_ICON_REGISTRY` must add it.
- **`theme.with(...)` adds parts to a theme.** Every theme from `createTheme` has `with(...parts)`, which returns the theme with more parts or part lists; a part replaces the theme's part of the same scope. The planner, editor and chart parts use it: `nova.with(novaPlanner, novaEditor, novaChart)`, with each list imported from `@awdlab/jig/themes/<theme>/<control>`. Their templates are part of the core `ThemeTemplate`, so typed `pt` covers them without an extra import.
- **Native date and time pickers on touch devices.** New `jig-time-input` (`@awdlab/jig/time-input`): a time of day whose value is always `'HH:mm'` (`'HH:mm:ss'` with `showSeconds`), a mask on desktop and the platform's own `<input type="time">` on touch devices, with `format`, `min` / `max` and `native`. `jig-calendar` gets the same `native` input (`'auto' | 'always' | 'never'`): in native mode the field is `<input type="date">` (`datetime-local` with `showTime`), the calendar icon opens the platform picker, and the value stays a `Date`. Its popup time field is now a `jig-time-input`. `Platform.isTouchDeviceAfterRender` is `isTouchDevice` that stays `false` until the first render, so SSR hydration matches. The input theme hides the native picker indicator and styles native date and time fields; `input[jigInput]` of a date or time type no longer reports `empty`. `formatDate` / `parseDate` moved to `@awdlab/jig/mask-input` (still re-exported from `@awdlab/jig/calendar`). The Playwright package adds `JigTimeInputHarness` and `JigCalendarHarness.native`.

Behaviour change: `native` defaults to `'auto'`, so on touch devices every `jig-calendar` now opens the platform's date picker instead of the popup. Set `native="never"` to keep the popup.
- **New `@awdlab/jig/editor` package with `jig-editor`.** A rich text editor built on Tiptap. Its value is an HTML string, so it works with signal forms, reactive forms and `[(value)]`. The toolbar (`tools`, `DEFAULT_EDITOR_TOOLS`) covers undo and redo, headings, bold, italic, underline, strikethrough, code, lists, quotes, code blocks, dividers and links; Tiptap loads on first use. `instance` exposes the Tiptap editor, and the strings follow the jig language (English and German).

**Editor theme parts.** `novaEditor`, `shadeEditor` and `materialEditor` (from `@awdlab/jig/themes/<theme>/editor`) are added with `theme.with(...)`; `ThemeTemplate.editor` types `pt` for the editor.

**`JigEditorHarness`** drives `jig-editor` in Playwright tests.
- **Fix table cells rendered by `@if`, form submits from control buttons, hint layout, menu icons and table cell overflow.** A `jigTableTd` / `jigTableTh` created by `@if` or `@for` now lands in its DOM column, and siblings after it shift along. Every button inside a control template is `type="button"`, so accordion headers, tabs, paginators and the like no longer submit a surrounding `<form>`. `jig-hint` content flows as one inline run instead of breaking into flex columns. `jig-menu` renders each item's `icon`. Table body cells all stay on one line and clip, whatever they hold (opt out with `white-space: normal`), with a small gap between inline controls; `jig-tag` no longer shrinks or wraps its label.
- **`jig-board` columns move by keyboard.** With `columnsMovable`, each column header starts with a move handle (a button named "Move column …", new theme classes `column-handle` and `column-handle-icon`, default icon `board-column-move`, overridable with `iconColumnMove`). Space or Enter picks the column up, Left/Right move it one place, Home/End to the ends, Space or Enter drop it and Escape or focus loss cancel; each step is announced, `columnMoved` fires once on the drop, the picked-up column carries `data-grabbed`, and the handle gets the focus back after the move is applied. The handle is also a pointer drag handle. `JigBoardColumnHarness` gains `handle` and `JigBoardHarness` `keyboardMoveColumn()`.
- **New `@awdlab/jig/board` entry with Kanban board model helpers.** `BoardColumn`, `BoardCard`, `applyBoardMove` and `applyBoardColumnMove` describe a board and apply card and column moves to plain arrays without mutating them.

**New `jig-board` control.** A Kanban board with pointer, touch (long press) and keyboard drag, a ghost, drop indicators and edge auto-scroll. Space picks a card up and Enter emits `cardClicked`. It emits `cardMoved`, and `columnMoved` when `columnsMovable` is set, without changing its inputs, marks columns over their soft `limit` with `data-over-limit`, and ships the `ThemeTemplate.board` scope with English and German strings. `focusCard(id)` focuses a card after the next render.

**Board theme parts and test harness.** The base, nova, shade and material themes style `jig-board` (scrolling columns, ghost, drop indicator, over-limit and grabbed states, snap scrolling on mobile), and `JigBoardHarness` drives it in Playwright tests.
- **`jig-board` columns can cap their cards behind a "Show more" button.** `BoardColumn.shown` sets how many cards a column renders at first and `showMoreStep` how many more each click reveals (`shown` when unset); the header and footer `count` stays the full total. The button is a `jigButton` with the new theme class `show-more`, labelled by the `board.showMore` translation or the new `labelShowMore` input (a string, or a function of the hidden count for a label that names it). Drops and keyboard moves land among the shown cards, so `cardMoved`'s `index` still counts from the top. `JigBoardColumnHarness` gains `showMoreButton`.
- **New `@awdlab/jig/chart` package with `jig-chart`.** A chart built on Chart.js that takes its colours and fonts from the jig theme. Datasets without colours get the theme's eight-colour series palette, `options` are Chart.js options merged over themed defaults, and the chart redraws when dark mode or the theme changes. `elementClicked` reports clicked data points, `instance` exposes the Chart.js chart, and the data is also offered to screen readers as a hidden table. Chart.js loads on first use.

**Chart theme parts.** `novaChart`, `shadeChart` and `materialChart` (from `@awdlab/jig/themes/<theme>/chart`) are added with `theme.with(...)`, and `ThemeTemplate.chart` types `pt` for the chart; the parts expose the theme as `--jig-chart-*` custom properties.

**`JigChartHarness`** drives `jig-chart` in Playwright tests.
- **Mask input and calendar take `describedBy`, date/time sections are announced by translated names, and the dropdown list stays inside its popover border.** `jig-mask-input` and `jig-calendar` gain a `describedBy` input that sets `aria-describedby` on the focusable input (e.g. a `jig-hint`'s `controlId`). Date/time mask sections are labelled "Hour", "Minute", "Day", … (German "Stunde", "Minute", "Tag", …) via the new `maskInput_segment_*` translations instead of their internal keys (`hour24`); custom segments keep their names. The base list box is `box-sizing: border-box`, and inside `jig-dropdown-list` the list follows the popover's radius and paints no background or shadow of its own, so its rows no longer cover the popover border in apps without a global border-box reset.
- **Shade link buttons with the default surface color are readable again.** They painted their text with the surface base color, which is the page background; they now use the text color.
- **Planner items in Nova and Shade are solid bars in their calendar color, without the colored left stripe.** Text turns white or black to read on the color, and done items fade to a tint. Material keeps its tonal items.
- **Planner: time format, week numbers, a title template and drops from outside.** All four are opt-in; without them nothing changes.

- `timeFormat` on `jig-planner` adjusts how times are written, on top of the locale: `{ hour: '2-digit' }` gives `08:00` where the locale writes `8:00`, `{ hourCycle: 'h23' }` a 24-hour clock. It applies to the gutter's hours and every item's times. `formatTime`, `formatHour`, `formatSpanTime` and `formatSpan` take it as an optional last argument.
- `weekNumbers` shows the ISO week at the start of each month row (the week of the row's Monday), with a "Week n" accessible name (`weekNumber` translation). The base theme gives it a gutter (`--jig-planner-week-number-width`, class `month-week-number`).
- `jig-planner-header` takes a title template (`templateTitle` or `<ng-template #title let-title let-range="range">`) inside its live heading, with the planner's title and the visible range.
- `externalDrop` accepts HTML drag and drop from outside the planner: a drop on a slot or day emits `externalDropped` with the slot (one slot long, or the whole day), its calendar column and the drag's `dataTransfer`.
- **`jig-editor` derives its schema from `tools`, gets custom and detachable toolbars and toolbar overflow.** Each tool now enables its formatting and anything without a tool is stripped; the new `features` input adds formatting reachable only through shortcuts, markdown and paste. `toolbarOverflow` (`'wrap'` or `'popover'`) passes through to the toolbar. An `<ng-template #toolbar>` (or `templateToolbar`) replaces the built-in toolbar with live tool state in its context, and the new `jig-editor-toolbar` renders either toolbar anywhere on the page. The themes scope tool styles under the toolbar, frame a detached toolbar, and let the editable fill the whole document area so every click in it lands. The link form opens in a popover anchored to the Link button (or the selection when a custom toolbar's `run()` gets no event), with a themed `jig-input-field`; `EditorToolState.run` takes the click event.
- **`jig-editor` has a templatable footer.** Set it with an `<ng-template #footer>` child or `templateFooter`; its context (`templateTypes.footer`, `EditorFooterContext`) is the Tiptap editor plus `words` and `characters`, refreshed on every change. The themes give it a quiet bar with small, muted text. Toolbar buttons are denser, square icon buttons with larger icons in the full text colour, and the Nova editor now has a primary focus border and ring, a solid active tool and primary list markers.

**`jig-planner` exposes `templateTypes.dayHeader`** for typing day header templates.

**More controls expose `templateTypes`** for typing their templates with `jigTemplate`: `jig-rating` (`indicator`), `jig-toast` and `jig-snackbar` (`content`, `header`), and `jigTableFilterableColumn` (`filter`), which is now exported as `jigTableFilterableColumn`.

**`jig-step`, `jig-tab`, `jigTooltip` and `jigTableFilterableColumn` take their templates from base classes** (`StepTemplates`, `TabTemplates`, `TooltipTemplates`, `TableFilterableColumnTemplates`), like the other controls; their inputs and content children are unchanged.
- **The mouse wheel over `jig-board` cards scrolls the page and the board again.** The Nova, Shade and Material themes no longer set `overscroll-behavior: contain` on the column body, which kept wheel scrolling over a card from reaching the page or the board's columns.

## @awdlab/jig-themes 0.0.12 (2026-12-12)

- **Toast and snackbar regions, the drawer and the material dialog no longer draw the browser's frame.** Their base themes left the user agent's popover or dialog border (for the regions also the padding) in place, which showed on pages without a CSS reset.
- **The `jig-input-field` clear button works with `jig-select`.**

- It empties the selection (`null`, or `[]` with `multiple`) and focuses the select; before, clicking it did nothing.
- It sits right before the select's chevron instead of at the start of the field.
- It only exists while the select has a value and is neither disabled nor readonly.
- It no longer disappears because the select's filter input is empty.

## @awdlab/jig-themes 0.0.11 (2026-11-08)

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
- **Template scopes and class names are kebab-case everywhere.** The spin-buttons and scroll-shadow scopes and the snackbar, toast and input-field class names now follow the kebab-case convention, so generated classes and `pt` keys change. Custom CSS or `pt` configs targeting the old names must update.

Migration:

- Scope `spinButtons` → `spin-buttons` (`.jig-spinButtons-*` → `.jig-spin-buttons-*`).
- Scope `scrollShadow` → `scroll-shadow` (`.jig-scrollShadow-*` → `.jig-scroll-shadow-*`).
- Snackbar: `defaultHeader` → `default-header`, `defaultHeaderText` → `default-header-text`, `defaultContent` → `default-content`, `progressBar` → `progress-bar` (keyframes `jig-snackbar-progressBar` → `jig-snackbar-progress-bar`), `closeButton` → `close-button`.
- Toast: `defaultHeader` → `default-header`, `defaultHeaderText` → `default-header-text`, `defaultContent` → `default-content`.
- Input field: `labelKind-*` → `label-kind-*` (e.g. `.jig-input-field-labelKind-on` → `.jig-input-field-label-kind-on`).
- Playwright: `themeClasses()` keys for the classes above follow the new names (e.g. `classes['default-header']`).
- **The theme folders share one structure.** Shade and Material now ship a `global` part that extends the base one, like Nova. The themed `resizable` parts extend `base/resizable` instead of copying its CSS, so `resize: both` also applies in unstyled mode. `api/style`, `api/theme` and `api/utils` get `index.ts` barrels; `@awdlab/jig-themes/api` exports the same names as before.

Migration:

- `@awdlab/jig-themes/base/colors` is removed (it had no importers). Copy the palette you need into your own theme part.
- **Theme styles, tokens and focus rings line up across themes.** Each theme has one focus-ring helper in `base/focus.ts`, used by every part that draws a ring: Nova's `controlRing` (now with an optional color, also used by the button), Shade's `focusRingStyles`/`focusRing`, and a new Material `focusRing`. Shade and Material gain a `size.height.control` token that fields, buttons and OTP boxes share, Material gains a `backdrop` token part for dialog and drawer, and Shade gains `color.info`/`success`/`warning` for hint and state. Hardcoded transition durations now use the `anim.time.*` tokens, and Material's badge and stepper use contrast tokens instead of `#fff`. Gaps are filled: Material's indeterminate checkbox, Shade's table row actions, skeleton and error rows, mask-input separators, disabled tag-input tags, and Nova's tree toggle icon. Controls now apply theme classes that were styled but never set: dialog `close-button`, filter-field/filter-builder `active-indicator` (a dot while a filter is active), item-view `hidden-separator`, table `row-action-button`, and button `loading` via the new `jigButtonLoading` input (sets `aria-busy`).

Migration:

- Nova: `ring`, `ringTemplate` and `controlRing` moved from `nova/base/field.ts` to `nova/base/focus.ts`. Both are re-exported from `@awdlab/jig-themes/nova/base`, so imports from there are unchanged.
- Shade: `focusRing` is now a function. `${focusRing}` → `${focusRing(v)}`.
- Shade `ShadeSchemeColors` requires `info`, `success` and `warning`.
- Template class names removed because no control applies them: calendar `month` and `months`, table `foot`.

## @awdlab/jig-themes 0.0.10 (2026-11-04)

- **Pressing the `jig-slider` track now moves the value live.** The nearest handle jumps to the pointer on press and follows it until release, where `valueCommit` fires; before, the value only changed on click. The track now reacts to pointer events, so a scripted `click()` on it no longer moves the value, and a click on a thumb bubbles to ancestors as a click on the track already did. The press area is now `2rem` tall, shows a pointer cursor and reaches past the track's ends, overhanging the control by up to `0.5rem` along its long sides unless it is `disabled` or `readonly`.

## @awdlab/jig-themes 0.0.9 (2026-10-26)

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

## @awdlab/jig-themes 0.0.8 (2026-10-24)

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
- **An app can add kinds and colors of its own, and remove ones its theme ships, from a single declaration.** `customizeKinds` and `customizeColors` derive the lists from the active theme; the same object feeds the `JigCustomTypes` augmentation and the new `theme.kinds` / `theme.colors` / `theme.defaults` config fields, so the typed union and the runtime list that drives defaults and enumeration cannot drift apart. `remove` is typed against the theme's own values, controls the customization omits keep falling back to whichever theme is active, and a default the app removed is dropped with a warning instead of being emitted as a banned class. `ThemeKind<Control>` and `ThemeColor` expose a theme's values for apps that only want the types. `createTheme` now keeps its `COLORS` parameter in its return type, which `customizeColors` needs in order to read a theme's colors.
- **`jig-dropdown-list` stays inside its popover in shade and material, and its sticky group headers no longer scroll away.** Those two themes shipped no `dropdown-list` part at all, so the base rules that size the popover content and strip its padding never applied and the list grew to its full content height inside a popover capped by `maxHeight` — 1638px of items in a 260px box, with no scrollbar. The list-box scroller also used `flex: 1`, which pins its box to the viewport height while its content overflows; as the containing block of the sticky group headers, that unstuck every header once you scrolled past one viewport, in every theme. Group headers no longer mix shapes either: the radius reset used to ride along with the divider on `:not(:first-of-type)`, leaving the first group a rounded chip among square ones. nova now breaks sections with its rounded chip and a gap, shade and material with a square header and a divider, and nova's command palette — which renders the group as a flat label rather than a chip — draws that divider itself.

Release times are Central European Time (CET/CEST), the project's local time zone.

## @awdlab/jig-themes 0.0.7 (2026-10-22 00:55 CEST)

### Breaking

- `jig-input-field` theme parts style a single `invalid` class reported by the control, instead of matching `:has(.ng-invalid.ng-touched)` / `:has([aria-invalid='true'])`. Custom field parts that restated those selectors need updating.

### Fixed

- `styleScope` actually scopes the generated CSS — the generators read `styleScope` while `applyTheme()` passed `scope`, so every rule fell back to `:root` and two themes on one page overwrote each other.
- A scoped theme matches dark mode on an ancestor (`:root.dark &`); unscoped themes keep emitting `&.dark`.
- A top-level `@media` block is emitted with its rules inside the scope selector; `@keyframes` and other non-style at-rules stay global.
- Generated `<style>` elements carry Angular's `CSP_NONCE` (or the `nonce` option outside Angular), so a nonce-based `style-src` no longer drops them.
- Style content is written with `textContent`, keeping the library clear of Trusted Types sinks.

## @awdlab/jig-themes 0.0.6 (2026-10-21 19:25 CEST)

### Fixed

- An invalid form no longer marks every field inside it. The nova, shade and material `jig-input-field` parts matched any field nested under an `.ng-invalid.ng-touched` ancestor.

## @awdlab/jig-themes 0.0.5 (2026-08-24 23:47 CEST)

### Fixed

- The package is installable again — it shipped two manifests, and the root one pointed at an `./index.js` that lived a directory down with no `exports` at all.
- The 300-plus theme-part subpaths resolve through one `exports` pattern, so the 313 empty marker `package.json` files are gone and a new part can no longer be unresolvable because its marker was forgotten.
- Import specifiers are emitted correctly at the source (`module: nodenext` plus explicit `.js`); the post-build rewrite script, which never fixed the side-effect import in `typed.d.ts`, is deleted.

The `nova` / `shade` / `material` entry points keep their explicit mapping so `typed.d.ts` loads for the typed path and not for `/untyped`.

## @awdlab/jig-themes 0.0.4 (2026-08-17 23:36 CEST)

- Release tooling only. No theme changes.

## @awdlab/jig-themes 0.0.3 (2026-08-17 22:53 CEST)

- Release tooling only. No theme changes.

## @awdlab/jig-themes 0.0.2 (2026-08-17 22:07 CEST)

- Release pipeline fixes. No theme changes.

## @awdlab/jig-themes 0.0.1 (2026-08-13 23:22 CEST)

First stable release.

### Added

- Theme parts for the new controls: `tag-input`, `dropdown-list`, `skeleton`, `meter` and `toolbar`, across base, nova, shade and material.
- Right-to-left support. Padding, margins, borders and radii are written as logical properties; gradients, `background-position`, `transform-origin` and `translate()` offsets are mirrored per theme with `:dir(rtl)`.
- Skeleton animation is a themed concern: base renders flat, nova and material sweep a gradient, shade pulses opacity. A part that restates the `background` shorthand must restate `background-clip` with it.
- Meter items without a `color` cycle a per-theme palette — eight hues in nova and material, an interleaved primary ramp in shade, `currentColor` under base.
- `jig-input-field` draws the required marker in CSS, hidden from the accessibility tree.
- `jig-hint` collapses through a `root-collapsed` class instead of an inline `display: none`.
- Slider range mode fills between the two handles.

## @awdlab/jig-themes 0.0.1-next.5 (2026-08-08 01:35 CEST)

### Added

- `@awdlab/jig-themes/<theme>/untyped` — apps loading more than one theme opt out of the extra augmentations, since two `JigThemeTypes` augmentations clash and the first one loaded silently wins.

### Fixed

- Each theme ships a `typed.d.ts` barrel that references `theme-types.d.ts`, so `kind` and `color` finally resolve to the theme's literal unions. Nothing previously pulled the augmentation into a consumer's program.

## @awdlab/jig-themes 0.0.1-next.4 (2026-08-07 22:32 CEST)

### Fixed

- Contrast (WCAG 1.4.3): every muted `color:` in nova moves one shade darker (400 → 500, 500 → 600, 600 → 700), lifting table head, upload size and color-picker channel labels from 3.85:1/4.06:1 to 5.47:1 or better. Backgrounds and borders are untouched.
- Target size (WCAG 2.5.8): inline icon buttons hold a 24×24px minimum in the base theme — tree toggle, input-field clear, table row actions. The chip remove button grows from 22px to the same minimum.
- Stuck group headers paint over the scroll port's padding band, keeping the gap to the container border.

Mask-input placeholder segments and calendar other-month days stay below 4.5:1 by decision, with a scoped opt-out recording the measured ratio.

## @awdlab/jig-themes 0.0.1-next.3 (2026-08-07 01:43 CEST)

### Added

- `backdrop` theme part in nova and shade (`backdrop.scrim`, `backdrop.blur.*`) — modal dialog and drawer backdrops blur what sits behind them.
- Theme parts for `jig-kbd` and `jig-command` across base, nova, material and shade.

### Changed

- Nova theme redesign.

## @awdlab/jig-themes 0.0.1-next.2 (2026-07-28 00:45 CEST)

### Fixed

- Validity state styling and assorted smaller issues.

## @awdlab/jig-themes 0.0.1-next.1 (2026-07-20 21:47 CEST)

### Added

- Base, nova and shade theme parts for `jig-otp`.

## @awdlab/jig-themes 0.0.1-next.0 (2026-07-17 01:31 CEST)

- First prerelease: release readiness set up.
