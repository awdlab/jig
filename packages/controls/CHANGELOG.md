# Changelog

## @awdlab/jig 0.0.21 (2027-01-01)

- **Planner: `swipe` now works in every view, not just the month.** Days, weeks, years and the agenda follow the finger and slide with the header's buttons, too. Paging keeps the hours in view. A week wider than the planner scrolls sideways first and pages at its edge; `jig-swipe-view` does the same for any content that scrolls sideways.

## @awdlab/jig 0.0.20 (2026-12-30)

- **The calendar tells screen readers about its popup.** The calendar icon now sits in a named button, which is a tab stop after the input, and says whether the popup is open. The popup is a dialog with a name. `Alt+ArrowDown` opens it from the field, and `Enter` no longer opens it while the calendar is readonly. Custom languages can translate the new key `calendar.selectDate`.
- **Dialog: refuse or delay a close with `beforeClose`.** The function is asked before Escape, the close button or a click outside closes the dialog. Return `false` to keep it open, or a promise to ask "Discard changes?" first. A dialog with it always opens as a modal. It also works with `createDialog`.
- **Drawers can stay at their edge on phones and follow the height of their content.** New `fullscreen` input on `jig-drawer`: `'auto'` (default, as before) fills the screen on compact viewports, `true` always, `false` never. Change the default for all drawers with `provideJigControls({ defaults: { drawer: { fullscreen: false } } })`. With `size="auto"`, a drawer at the top or bottom is as high as its content, up to 90% of the viewport.
- **Snackbars and toasts stay usable when a modal dialog opens after them.** A message that is already on screen moves in front of a modal dialog that opens later, also of one that opens on top of another, instead of staying inert behind it.
- **Recurrence input: `[followStart]="false"` leaves the rule alone when the app changes the start.** By default, a new value that differs only in `start` is still applied like a start picked in the panel, which can change the pattern, the end date and the start itself. With the option off, the value is shown as it is and `valueChange` fires only for changes made in the panel.

## @awdlab/jig 0.0.19 (2026-12-27)

- **Board: screen readers hear that Enter opens a card.** The card's description now mentions Enter, also in `readonly` mode, where a card had no description. **If you supply your own translations:** add the new key `board.openInstructions`.
- **Board: dragging scrolls the page, and drops beside a column count.** Holding a card at the top or bottom edge of the screen scrolls the page, or the closest scrolling container, once the column cannot scroll further. A card let go between columns or just beside the first or last one lands in the nearest column instead of jumping back; off the board the move is still cancelled.
- **Buttons grow when their label wraps.** The control height is now a minimum instead of a fixed height, so a label on two or three lines stays inside the button. Buttons with one line and icon buttons look the same as before. If you set a smaller `height` on a button in your own CSS, set `min-height` as well.
- **A year typed into the calendar's native date field is kept.** With `native="always"`, or on a touch device with a keyboard, typing 2027 ended up as 1907. The field and the value now wait until the year has four digits, and a year left half typed goes back to the value that is still set.
- **The calendar fits narrow screens and large font sizes.** It no longer keeps a minimum width of 300px: the days shrink with the container and the year moves to a second row when there is no room, so a 320px wide screen or a text size of 200% cuts nothing off. With enough space its layout is the same as before.
- **`jigContextMenu` now opens for the keyboard's menu key and `Shift+F10` too.** It used to accept only the right mouse button, so the browser's own menu showed instead.
- **Dialogs keep their buttons on narrow screens and only scroll their content.** With a large font size the footer buttons now wrap and a long title breaks, so the cancel and close buttons stay on the screen; the title of a drawer does the same. Absolutely positioned elements in long content, such as visually hidden text, no longer make the whole dialog scroll into an empty area. They are now positioned relative to the content of the dialog instead of the dialog.
- **`promptResult` of `jig-dialog` now emits once per prompt.** A dialog that is not a prompt no longer emits it when it closes, and a resolved prompt is no longer followed by a `null` result.
- **Dialog: questions can have a description, the role `alertdialog` and a chosen first button.** Set the new inputs `describedBy` and `role`, and `autofocus: true` on one of the `footerButtons`. All of them also work with `createDialog`.
- **Tooltips no longer leave a listener on the document.** `domEventHandler` now removes its listener when its component is destroyed. Before, every destroyed tooltip kept a `keydown` listener on the document.
- **Editor: screen readers no longer read the name of a toolbar button twice.** The tooltip was also set as its description.
- **Filter field, filter builder: typing a space no longer closes the popover, and the keyboard opens the filter like a click does.** `Enter` and `Space` on the buttons inside the popover work, a readonly filter stays closed, and `cancel` restores the applied value after opening by keyboard. An inline `jig-filter-field` now shows a bound `value` and follows it.
- **The peer `@floating-ui/dom` must be 1.8.1 or newer.** That version stops the "ResizeObserver loop" errors that popups logged while they changed their size.
- **Lists, trees and date fields show their active part in forced colours.** With a Windows contrast theme, the highlighted option of a list box, select, tag input, command palette or tree now has an outline, the selected one uses the system highlight colour, and so does the active section of a mask, date or time field. All built-in themes are covered.
- **Submenus of `jig-menu` now use the item template and `iconSubmenuIndicator` of their root menu.** Toasts and snackbars accept `iconClose` in their options.
- **Kbd: `keyNames` shows key names instead of Mac glyphs on Windows and Linux.** `mod+shift+a` reads `Ctrl Shift A`, or `Strg Umschalt A` in German; macOS keeps the glyphs. It is off by default. `defaults.kbd.keyNames` in the config turns it on for the whole app, including action buttons and the command palette. Custom translations need the new `kbd` section.
- **List box: "No items found" no longer appears while items are loading.** The text, which screen readers announce, waits until loading and filtering are done. This also fixes the suggestions of `jig-tag-input`.
- **`selectOnHover` no longer counts as a click.** `jig-list-box` and `jig-dropdown-list` emit `itemClicked` only for a click or `Enter`, so a dropdown list with `selectOnHover` stays open while the pointer moves over it.
- **Select, dropdown list and list box: the selected option is in view every time the list opens.** This now also works for later openings, virtual lists and the year list of the calendar. `scrollToSelectedItemOnInit` of `jig-list-box` scrolls whenever the list box becomes visible.
- **Calendar and mask input: a day of 29 to 31 can be typed over a shorter month.** Typing `31032027` over 15/02/2027 now gives 31/03/2027 in day-first formats. The month, or the year for February 29, empties until you type it; a day that does not exist, such as 31/02, becomes the last day of the month.
- **Calendar, time input and mask input: fast typing over a value no longer loses a digit.** Typing `2027` as the year could give `027`, because the control got its previous value back while you were typing.
- **The focus rings of the material theme are easier to see.** They are now solid instead of half transparent and reach a contrast of 3 against the page.
- **Inactive tabs in the material theme use the theme's text color.** They had the browser's default button color, which differs between browsers.
- **The focused menu item has a visible ring, and long labels start-align.** Moving through a menu with the keyboard was only shown by a faint tint; the tint stays and an inset ring is added in nova, shade and material. Labels that wrap are no longer centred.
- **Menu: Home and End move the focus to the first and last enabled item.**
- **Removed `templateGroup` and `#group` from `jig-menu`.** They were never rendered.
- **Accordion headers, tabs, menu items and more use the font of the page without a CSS reset.** Their native buttons fell back to the browser's default, such as Arial 13px. The same applies to stepper steps, breadcrumb items, calendar days and the inplace display. Apps with a reset that sets `font: inherit` on buttons see no change.
- **Snackbar, toast: the ref returned by `show()` has a `closed` promise.** It resolves when the message is gone, with the reason: `timeout`, `dismiss`, `action` or `hide`.
- **Snackbar, toast: closing one with the keyboard no longer drops the focus to the page body.** The focus returns to the element that had it last. When that element is gone, the first focusable element near it gets the focus.
- **Number input: a misplaced group separator is invalid instead of being dropped.** In an English locale `1,5` used to become 15; now the field goes back to its last value, while `1,500` is still 1500. The same goes for `1.5` in German. Negative numbers in locales with their own minus sign, such as Swedish, can be edited again.
- **Dialog, popover: the focus returns to the opener when an open one is destroyed.** Before, it was lost when an `@if` removed the dialog, or on `close()` of `createDialog`.
- **The page size select of `jig-paginator` now has an accessible name.** The text is the new translation `paginator_pageSize`.
- **Planner: days and times.** Slots that do not exist on the day the clocks go forward are skipped instead of having a wrong name, and a time in that hour becomes the moment of the change. `scrollTime` is applied again when the visible days change, until the user scrolls. The agenda writes its dates in the order of the locale.
- **Planner: layout fixes in all views.** The "+N more" list scrolls instead of squashing its rows and stays inside narrow screens. The month adjusts its rows when its height changes and when it is printed, and fills the planner with `swipe` on. A timed event shorter than 24 hours that runs past midnight is shown on its start day, with its time. In the day and week views, large hour labels widen the gutter instead of being cut off, events over several days keep their title in view, and a sideways swipe no longer goes back in the browser history while the grid has nothing to scroll sideways.
- **Planner: the all-day part of the day and week views is limited, and done tasks can go last.** It shows at most `maxAllDayItems` rows (3 by default, `Infinity` for all), then "+N more", like a month week. `doneLast` lists done items after the open ones of a day in the month and agenda views and in the "+N more" list.
- **Planner: more is said to screen readers.** Items describe the keys that move, resize and tick them. "+N more" says whether its list is open, and the list is a dialog that takes the focus and gives it back; its rows and the button are at least 24px high. A range selected with the keyboard is announced. "Moved" and "resized" are announced once `items` has the change, and "Change cancelled" when it does not arrive.
- **Popover: `closeOnFocusLeave` closes it when the focus moves out of it.** The focus stays where the user moved it. The anchor and popovers or menus opened from inside count as part of the popover. The popups of `jig-calendar` and `jig-recurrence-input` now use it, so they no longer cover the next field after Tab.
- **Recurrence input: new `format` and `locale` inputs.** `format` is the date format of the start and "until" fields, as in `jig-calendar`. `locale` sets how the summary, the selects and the preview write dates, times and names, for example `en-GB-u-hc-h12`. Without them nothing changes.
- **Recurrence input: the popup fits into a low window and scrolls.** Before, a part of it was cut off, for example at 200% zoom.
- **Recurrence input: correct units for an interval of 1, and years in the preview.** The panel reads "Every 1 week" instead of "Every 1 weeks" (German: "Jede 1 Woche"), and the unit select follows the interval. The preview shows the year once one of its dates is not in the current year; longer dates wrap instead of widening the panel. **If you supply your own translations:** `recurrenceInput.unit` and `recurrenceInput.everyLabel` changed shape to `{ one: { hourly, daily, weekly, monthly, yearly }, other: { … } }`, where `one` is used for an interval of 1.
- **Radio group, button group, toolbar, stepper and `jigRovingGroup`: the focus is no longer taken back after a click or an arrow key.** Items get the focus within the key press or click itself, not one render later.
- **Scroller: a virtual list that was hidden shows the right items when it comes back.** Browsers reset the scroll offset of a hidden element without an event, so the list could show rows from its old position. `jigScrollAmount` now reads the offset again when its container is resized.
- **Select: opens with Space and the arrow keys, jumps to an option by typing, and focuses the filter on opening.** Letters highlight the next option that starts with them, except with `editable` or `filter`. With `filter`, you can type as soon as the list is open; a touch leaves the filter field unfocused. When the list closes, the focus returns to the select.
- **Shared code for twin controls.** Filter field and filter builder, toast and snackbar, and the table's header and body cells use one implementation for what they have in common. Unused internal helpers are gone.
- **A switch that is off is now easy to see in nova and shade.** The track is darker and reaches the 3:1 contrast to the page that WCAG asks for, in light and dark mode. In dark mode the thumb is light instead of nearly black, and read-only switches have a greyer thumb. In nova, invalid switches use a stronger red. The material theme is unchanged.
- **Tag input: the tags of a disabled field look disabled.** The themes had the style, but it never applied.
- **The shade and material themes now reach a text contrast of 4.5.** Muted text in light shade is slightly darker. In material, filled buttons pick black or white text where the theme's own text colors are too weak and change to the next palette shade on hover, focus and press, and toggle buttons are easier to read.
- **Themes built from single parts no longer bundle every base part.** Each nova, shade and material part imports only its own base part, so one part costs about 15 kB instead of 145 kB (raw). Importing `KINDS` or `COLORS` no longer adds the whole theme either.

## @awdlab/jig 0.0.18 (2026-12-23)

- **Editor: `format="markdown"` reads and writes the value as Markdown.** Text that only looks like Markdown, such as `- 5 °C` or `# 5`, is escaped and comes back as typed. It uses Tiptap's official extension, the new optional peer `@tiptap/markdown`; the default stays `html`.

## @awdlab/jig 0.0.17 (2026-12-23)

- **Actions can have a more specific accessible name.** `JigActionButtonConfig` gains an optional `ariaLabel` for snackbar and dialog actions, e.g. `{ label: 'Undo', ariaLabel: 'Undo removing Apple' }`. Without it, the label stays the name.
- **Themes now set `box-sizing: border-box` globally.** Controls keep their size in apps without a CSS reset; until now list items, calendar, table, tabs, switch and others grew by their padding and border. If your app has no such reset, your own elements switch to `border-box` too, so elements with a fixed size plus padding or a border get smaller. The rule has no specificity, so any `box-sizing` in your own unlayered CSS still wins. With a `styleScope`, it only applies inside that scope.
- **Disabled calendar days are the weakest in the grid.** In nova and material, days that cannot be chosen were darker than the selectable days of the next month. Disabled days now use a weaker colour and a line through the number, and days of other months a stronger colour that meets the 4.5:1 contrast. The shade theme is unchanged.
- **The calendar popup shows its month, year and time fields right away.** They waited until the browser was idle, so on a busy page they could stay missing for as long as the page was busy.
- **The calendar names its grid and days in jig's language.** The accessible names of the day grid and of each day followed the browser language, so a German calendar was read out as "Monday, November 23, 2026" in an English browser. They now use the language set for jig, also after `setLanguage()`.
- **Clearing the calendar's time field keeps the selected date.** Pressing Backspace on the hour, or emptying the native time field, set the calendar's value to `null`, and typing a new time did not bring the date back. The value now stays until a complete time is entered, and leaving the field before that shows the time still set.
- **The calendar's time field has an accessible name.** The time field below the days had no name for screen readers, neither as a masked nor as a native field. It is now called "Select time" / "Uhrzeit auswählen", from the new translation key `calendar.selectTime`. Custom translations need to add that key.
- **Angular 22.3 refresh; the angular#69756 workaround is gone.** Angular peers now publish as `^22.3.4`, and `tslib` moves to `^2.9.1`. Angular 22.3 attaches validator directives (`required`, `minlength`, custom `NG_VALIDATORS`) to `FormValueControl` hosts under `ngModel`, `[formControl]` and `formControlName` itself, so jig's own merge, `injectNgControlValidators()` from `@awdlab/jig/base`, is removed. A directive validator removed on destroy now leaves the control's `errors` as they are until its next validation, the same as Angular's CVA path. `@awdlab/jig` is now built with Angular's library builder (`@angular/build:library`) instead of the deprecated ng-packagr: the entry points, bundles and exports are unchanged; `package.json` gains `main` and `types`, and declaration files reference shared types from sibling entry bundles instead of inlining them.
- **The dialog's `autofocus` input is documented with its real default, `false`.** It never followed `modal` as the docs claimed, so existing dialogs keep their initial focus. The plain attribute form `<jig-dialog autofocus>` now works too.
- **Keyboard users can close a dialog with `closeBy="none"`.** Escape does not close such a dialog, so its close button is now part of the tab order. In Firefox it therefore also gets the initial focus, as it already did in Chromium and WebKit; an `autofocus` element still wins.
- **Dialog stays open when a file picker inside it is cancelled.** The bubbling `cancel` event of an `<input type="file">` is no longer mistaken for the dialog's own.
- **App-wide default for the dialog's `fullscreen`.** `provideJigControls({ defaults: { dialog: { fullscreen: false } } })` keeps dialogs floating on phones without setting `[fullscreen]` on each one. The default stays `'auto'`, and a single dialog can still override it.
- **Dialog keeps its header and footer in place for directly projected content.** Content placed straight inside `<jig-dialog>` now sits in the same scrolling content box as `<ng-template #content>`. Loose elements inside it follow normal document flow instead of being stacked as flex items of the dialog.
- **Dialog applies `size.height`.** `[size]="{ height: '500px' }"` was ignored; it now sets the height of the dialog like the other `size` values. In a dialog taller than its content, the footer now sits at the bottom edge.
- **Editor: Tab leaves the text instead of indenting a list item.** Tab and Shift+Tab now always move the focus, so keyboard users no longer change a list on their way out. Set the new `captureTab` input to indent and outdent list items with them as before.
- **Editor: Escape closes the surrounding dialog, and spaces and table cells are kept.** Escape in the text no longer gets swallowed. Spaces that HTML would collapse are written into the value as `&nbsp;`, so they survive loading it again. A pasted or loaded table becomes one line per row with ` | ` between the cells.
- **Editor: `loadFailed` reports when Tiptap could not be loaded.** The new output emits the error, so an app can show a message in place of the empty editor. The error is logged instead of surfacing as an unhandled rejection.
- **Editor: `markdownShortcuts` turns the markdown typing rules off.** With `[markdownShortcuts]="false"`, text such as `*62*` or a leading `- ` stays as typed. The default is unchanged.
- **Filter dates show in jig's language.** The chips of `jig-filter-bar` and the summary of `jig-filter-builder` formatted dates in the browser language, so a German app in an English browser showed "12/24/2026". They now use the language set for jig, also after `setLanguage()`. `formatConditionValue()` takes the locale as an optional third argument.
- **Selected and focused states are visible in forced colours mode (Windows contrast themes).** The switch, menu, calendar, toggle button, select button and tabs showed their state only through backgrounds and shadows, which that mode removes. They now use the system colours for it in every built-in theme, and input fields and OTP cells no longer all look focused.
- **Three German texts no longer use "Sie".** The required message of `jig-otp` and the required and count messages of `jig-tag-input` are now neutral, like all other German texts.
- **`jig-input-field` no longer presses buttons inside it.** A click on a button, link, input or editable text in the field is left to that element, so removing a tag removes one tag and a click into an editor only places the cursor. A click on the empty area moves the focus. Content that isn't a jig control, such as a custom `role="button"`, is now focused by it instead of clicked. A `jig-editor` in a field is now its control: the label names and focuses the text, and the field shows its invalid state and required marker.

With `labelKind` `in` or `floatIn`, scrolled textarea text no longer runs through the label. The field also keeps its size in apps without a global `border-box` reset.
- **Typed text reaches the form within the event.** `jigInput` (inputs and textareas), `jig-mask-input` and `jig-otp` copied what was typed into `value`, and so into a bound signal-forms field, one frame later. A save by shortcut or button right after typing could miss the last characters. They now set `value` during the DOM event, as do the controls built on them (`jig-time-input`, `jig-calendar`, `jig-tag-input`, `jig-edit-inplace` and others). `valueChange` therefore fires once per `input` event instead of once per frame. `jigNumberInput` still commits on blur and Enter.
- **Tab into a mask always starts at the first section.** `jig-mask-input`, and with it `jig-time-input` and the `jig-calendar` input, kept the section used last, so typing a full time after coming back changed only the minutes. Keyboard focus now starts at the first section every time. A click still activates the clicked section, and switching windows keeps the current one.
- **Menu items can be checked or current.** A `MenuItem` takes `checked` and `type: 'radio' | 'checkbox'`: it is announced as `menuitemradio` or `menuitemcheckbox` with `aria-checked`, and shows a check mark (`iconChecked` replaces it). An item whose `route` is the current page gets `aria-current="page"` and bold text. Custom icon registries passed to `withCustomIcons()` need the new `menu-checked` key.
- **Popover menus focus their first enabled item.** Opening a `jig-menu` whose first entry is a separator or disabled left the focus on the trigger, so the arrow keys did nothing. Submenus opened with the keyboard follow the same rule.
- **A menu inside a popover gives the focus back when it closes.** After Escape or choosing an item, the focus returns to the element that had it before the menu opened. Before, it was lost to the page body.
- **Menu arrow keys skip disabled items.** `ArrowDown` and `ArrowUp` in `jig-menu` now move to the next enabled item. Before, the focus stayed in front of a disabled one, so the items behind it were out of reach.
- **Popover menus open submenus on hover, as documented.** `openSubmenuOnHover` now follows `popover` when unset. Set `[openSubmenuOnHover]="false"` to keep submenus click-only.
- **`jigMovable` no longer hides the control it sits on.** Surrounding controls such as `jig-input-field` find a control that is also movable, and `unstyled` on a `jig-dialog` or on a `jigMovable` element with a drag handle no longer throws an `InvalidCharacterError`.
- **Snackbars and toasts shown while a modal dialog is open are usable.** They were visible but inert, and a click on one closed the dialog. `Escape` on a focused, closable snackbar or toast closes only that one. A notification that was already there when the dialog opened stays behind it.
- **Text of filled nova buttons stays readable on hover and press.** The label kept the color picked for the resting shade and dropped as low as 2.06:1. It now switches between dark and light with the background, as do the selected calendar day and the current page of the paginator. The error color moves slightly (`#ed1612` to `#f2140d`) so that its label reaches 4.5:1 at rest too.
- **nova's focus ring is a solid 2px line in the text color.** The translucent ring reached only 1.15:1 to 2.85:1 against the page. Every nova control now gets a near-black ring on light and a near-white ring on dark; the rating shows one ring around all symbols instead of one per symbol. Input fields keep their colored border and soft ring. For custom themes built on nova: `controlRing` now returns the whole outline value and takes no color.
- **The planner keeps items, weeks and the row limit per month.** The month view renders from a list of months instead of one, which paging with a swipe builds on. Nothing changes on screen.
- **The planner's month view can be swiped (#164).** With `swipe="full"` or `swipe="grid"` the neighbouring month follows the finger, and `step()` slides to it. `grid` leaves out the neighbour's items until it has come to rest, which is cheaper with many items. The movement is set with `--jig-planner-swipe-duration` and `--jig-planner-swipe-easing`.
- **Popovers keep a gap to the screen edge.** A popover, menu, dropdown or tooltip that is shifted back into view now stays 8px away from the edge instead of touching it. One that already fits stays aligned with its anchor.
- **`pt` `$classes` accepts any white space and ignores empty entries.** Extra spaces, line breaks and empty strings, as in `['field', invalid ? 'bad' : '']`, no longer log a warning or drop classes.
- **`pt` `$styles` accepts CSS custom properties.** Keys that start with `--`, such as `'--icon-size': '10px'`, type-check and are set on the element, and removed again when the `pt` value changes.
- **Overflowing tabs, boards, upload lists and editors are no extra tab stops in Firefox.** Firefox makes every scroll container a tab stop, which put unnamed stops before the active tab, the board cards, the file buttons and the editor document. Containers without focusable content, such as an empty board or a disabled editor, keep that stop because it is the only way to scroll them by keyboard.

**`jig-scroller` has a `label` input for its accessible name.** A scroller with `focusable` or `label` now also gets `role="group"`, unless the host has a role of its own.
- **Select button is exposed as a radio group instead of a group of switches.** The group has `role="radiogroup"` and each option `role="radio"`, and arrow keys, Home and End now select as they move. With `allowUnselect` the options are buttons with `aria-pressed`, arrow keys only move focus, and clicking the selected option now really clears the value to `null` (it only looked unselected before). Tests that look up options with `role="switch"` need the new roles. Custom themes that style a read-only toggle button by `[aria-readonly='true']` should use `[data-readonly]`.
- **Snackbar buttons are readable and show their focus on the dark snackbar.** `text` and `link` actions (and material's outlined `secondary`) used the text color made for the page, down to 2.08:1 in nova, and the focus ring of all snackbar buttons reached only 1.28:1. Both now use the snackbar's light text color in the nova, shade and material themes, so the `color` of a `text` or `link` action no longer tints its label there.
- **Snackbar action labels stay on one line.** When the text and the actions do not fit beside each other, the actions move below the text instead of wrapping their labels out of the buttons. `JigSnackbarHarness` gains an `actions` locator.
- **Snackbars use the available window width before their text wraps.** On narrow screens the snackbar host was limited to half of the window. It now grows up to `35rem` or the window width minus a gap on each side, in the nova, shade and material themes.
- **Snackbar keys follow the order on the screen, and snackbars and toasts work in unit tests.** `ArrowUp`/`ArrowDown` move to the snackbar above/below, and `Home`/`End` to the top/bottom one. Injecting a snackbar or toast creator without a bootstrapped application no longer throws an uncaught error; the host is attached to `document.body` instead.
- **New `jig-swipe-view` (beta): swipe through your own pages.** One template renders a numbered row of pages, and the neighbouring page follows the finger. It has `min`, `max` and `loop`, `step()` for buttons, and a `state` per page so expensive content can wait until the page is at rest. The planner's month view now uses it; its API and behaviour stay the same.
- **`jig-swipe-view` no longer loses a swipe that starts right after a page change.** A finger that landed before the new page was drawn was ignored; it now catches the moving pages, like during the glide.
- **Tabs keep an initial `activeTab`.** `jig-tabs` no longer resets an `activeTab` set from the start to the first tab, so reloads and deep links with router tabs stay on their tab. The first tab is only selected when no tab has the given id.
- **`jig-tag-input` splits delimiters however the text arrives, and its row is no extra tab stop in Firefox.** Text from soft keyboards, dictation or a drop is split like typed text, after any IME composition has ended. An overflowing row of removable tags no longer adds an unnamed tab stop, and `jigScrollShadow` no longer keeps the start or top shadow for a leftover fraction of a pixel.
- **`jig-tag-input` can show suggestions only after typing.** The new `suggestionsMinLength` input sets how many characters open the list, and a callback is not asked before that. The default `0` keeps opening it on focus.
- **`jigTooltip` no longer hides the control it sits on.** The editor's `pt.tool` reaches the toolbar buttons, and a `jig-input-field` finds an input that carries a tooltip, so its label, invalid state and clear button work.
- **`jigTooltip` opens on focus only when the focus is visible.** A dialog that closes after mouse use and returns the focus to its trigger no longer opens the trigger's tooltip. Keyboard focus and focused text inputs still open it.
- **`jigTooltip` opens again in WebKit after a modal dialog hid it.** A dialog that opened and closed within the tooltip's hide delay left the tooltip closed when the focus returned to its anchor.
- **`jigTooltip` stays hidden until it has its position.** While the position was still being computed, the tooltip could appear in the top left corner of the page for a moment.
- **Scrolling a page by touch no longer operates the control under the finger.** A swipe that starts on a `jig-radio`, a `jig-slider`, `jig-spin-buttons` or a `jig-mask-input` used to select, move, step or focus it; now only a tap does. The page also scrolls when the swipe starts on a slider (across its track) or a spin button. `jigRovingItem` activates on `click` instead of `pointerdown`, and `jigDrag` leaves scrolling to the browser on hosts with a `pan-x` or `pan-y` `touch-action`.

## @awdlab/jig 0.0.16 (2026-12-20)

- **Breaking: install only `@awdlab/jig`.** The planner, editor and chart ship inside it as `@awdlab/jig/planner`, `@awdlab/jig/editor` and `@awdlab/jig/chart`; their libraries (`@tiptap/*` and `@iconify/icons-tabler` for the editor, `chart.js`, `temporal-polyfill`) are optional peers you add only when you import them. The themes and type contracts are re-exported as `@awdlab/jig/themes/*` (the complex controls' parts sit next to each theme, e.g. `@awdlab/jig/themes/nova/planner`, and are added with `nova.with(novaPlanner)`) and `@awdlab/jig/custom-types`; `@awdlab/jig-themes` and `@awdlab/jig-custom-types` are now regular dependencies of `@awdlab/jig`. `@awdlab/jig-playwright` resolves theme templates through `@awdlab/jig`, and the MCP server serves the new import paths.

Migration: remove `@awdlab/jig-themes` and `@awdlab/jig-custom-types` from your dependencies, then rewrite imports and `declare module` targets — `@awdlab/jig-themes/…` becomes `@awdlab/jig/themes/…` and `@awdlab/jig-custom-types` becomes `@awdlab/jig/custom-types`. A file that augments `@awdlab/jig/custom-types` must also import it (`import type {} from '@awdlab/jig/custom-types';`), or TypeScript reports `Invalid module name in augmentation`.
- **Dialogs go fullscreen on phones.** New `fullscreen` input on `jig-dialog` (and `DialogConfig`): `'auto'` (default) fills the screen on viewports narrower or shorter than 600px, `true` always, `false` never. A fullscreen dialog opens as a modal, ignores `size`, `movable` and `resizable`, and slides up from the bottom in every theme. **Behaviour change:** existing dialogs now open fullscreen on phones; set `fullscreen="false"` to keep the floating look. With `closeButton=false`, provide your own way to close it — phones have no Escape key and there is no backdrop to tap. The compact-viewport check now uses a media query (`Platform.isCompactViewport`) instead of the page body's size, so drawers no longer go fullscreen on desktop pages with little content. `JigMovable` and `JigResizable` gain `reset()`, re-enabling `jigMovable` no longer replays the last drag, and `limitToViewport` clamps to the viewport instead of the page content, so a movable dialog on a short page no longer jumps to the top. `jigResizable` likewise clamps a resize to the viewport instead of the page body, whose height can be 0. A modal dialog's light dismiss now needs the press to start on the backdrop too, so a drag or text selection released outside no longer closes it. The Playwright `JigDialogHarness` gains `expectFullscreen()`.
- **`jig-select` takes a `#footer` template (`templateFooter`) shown below the options inside the dropdown.** It is for an action that is no option, such as "Add tag…": it gets no checkbox and is not selectable. `jig-dropdown-list` projects content marked `dropdownFooter` below its list, in the new `footer` theme class (hidden when empty).
- **Breaking: custom icon registries and custom languages must cover the new controls.** A full custom `JIG_ICON_REGISTRY` must add the `board-column-move` and `recurrence-trigger` keys. A language passed to `registerCustomLanguage` must add the `board`, `planner`, `editor` and `recurrenceInput` sections and `maskInput.segment`; see the English translations for the keys.
- **New `@awdlab/jig/planner` control.** `jig-planner` shows events and tasks from several calendars in day, week, month, year and agenda views, with drag, resize, create and keyboard editing that only emits the proposed change. Custom item types register their own templates with `jigPlannerItemType`, and `providePlanner(…)` features transform items, guard edits and draw decorations such as working hours. `jig-planner-header` adds the navigation. Its strings live in jig's `I18n` under the `planner` key (English and German). Its styles are added with `nova.with(novaPlanner)` (also `shadePlanner`, `materialPlanner`). `ThemeTemplate` in `@awdlab/jig-themes` is now an interface, so packages can register their own controls. `@awdlab/jig-playwright` gains `JigPlannerHarness` and `JigPlannerHeaderHarness`.
- **New `jig-recurrence-input` control with RRULE helpers.** Edit a repeating date as a field with a popover or inline, with a `Temporal`-based value. `toRRule`, `parseRRule`, `expandRecurrence` and `describeRecurrence` are exported alongside the control. Monthly and yearly rules support Outlook-style patterns such as the last weekday or the second Sunday of May. The icon registry gains a required `recurrence-trigger` key, so consumers supplying a full custom `JIG_ICON_REGISTRY` must add it.
- **`theme.with(...)` adds parts to a theme.** Every theme from `createTheme` has `with(...parts)`, which returns the theme with more parts or part lists; a part replaces the theme's part of the same scope. The planner, editor and chart parts use it: `nova.with(novaPlanner, novaEditor, novaChart)`, with each list imported from `@awdlab/jig/themes/<theme>/<control>`. Their templates are part of the core `ThemeTemplate`, so typed `pt` covers them without an extra import.
- **`jig-calendar` takes `disabledDates`.** Pass a list of dates or a `(date) => boolean` predicate to exclude single days such as weekends or holidays. Disabled days render with `aria-disabled`, cannot be clicked, are skipped by the arrow keys, and a typed disabled date is rejected. It composes with `min` / `max`.
- **Native date and time pickers on touch devices.** New `jig-time-input` (`@awdlab/jig/time-input`): a time of day whose value is always `'HH:mm'` (`'HH:mm:ss'` with `showSeconds`), a mask on desktop and the platform's own `<input type="time">` on touch devices, with `format`, `min` / `max` and `native`. `jig-calendar` gets the same `native` input (`'auto' | 'always' | 'never'`): in native mode the field is `<input type="date">` (`datetime-local` with `showTime`), the calendar icon opens the platform picker, and the value stays a `Date`. Its popup time field is now a `jig-time-input`. `Platform.isTouchDeviceAfterRender` is `isTouchDevice` that stays `false` until the first render, so SSR hydration matches. The input theme hides the native picker indicator and styles native date and time fields; `input[jigInput]` of a date or time type no longer reports `empty`. `formatDate` / `parseDate` moved to `@awdlab/jig/mask-input` (still re-exported from `@awdlab/jig/calendar`). The Playwright package adds `JigTimeInputHarness` and `JigCalendarHarness.native`.

Behaviour change: `native` defaults to `'auto'`, so on touch devices every `jig-calendar` now opens the platform's date picker instead of the popup. Set `native="never"` to keep the popup.
- **New `@awdlab/jig/editor` package with `jig-editor`.** A rich text editor built on Tiptap. Its value is an HTML string, so it works with signal forms, reactive forms and `[(value)]`. The toolbar (`tools`, `DEFAULT_EDITOR_TOOLS`) covers undo and redo, headings, bold, italic, underline, strikethrough, code, lists, quotes, code blocks, dividers and links; Tiptap loads on first use. `instance` exposes the Tiptap editor, and the strings follow the jig language (English and German).

**Editor theme parts.** `novaEditor`, `shadeEditor` and `materialEditor` (from `@awdlab/jig/themes/<theme>/editor`) are added with `theme.with(...)`; `ThemeTemplate.editor` types `pt` for the editor.

**`JigEditorHarness`** drives `jig-editor` in Playwright tests.
- **An inline `jig-calendar` inside a `jig-input-field` keeps its own clicks.** Clicking a day or a navigation button no longer moves focus to the field's first focusable element.
- **Fix table cells rendered by `@if`, form submits from control buttons, hint layout, menu icons and table cell overflow.** A `jigTableTd` / `jigTableTh` created by `@if` or `@for` now lands in its DOM column, and siblings after it shift along. Every button inside a control template is `type="button"`, so accordion headers, tabs, paginators and the like no longer submit a surrounding `<form>`. `jig-hint` content flows as one inline run instead of breaking into flex columns. `jig-menu` renders each item's `icon`. Table body cells all stay on one line and clip, whatever they hold (opt out with `white-space: normal`), with a small gap between inline controls; `jig-tag` no longer shrinks or wraps its label.
- **A list box with plain string or number options no longer throws while rendering.** The sticky group check read the options with `in`, which fails on primitives and could leave a select's popup empty in Safari.
- **Stacked bars in `jig-chart` round only their outer ends.** Segments of a stack now meet flat instead of each one getting rounded corners.
- **`jigErrors` links its hint to the control.** With `jigErrorsHint` set, the hint's id is added to the control's `aria-describedby` (merged with existing ids, on the inner input for composite controls), so screen readers announce the validation message. The manual `aria-describedby` + fixed `controlId` workaround is no longer needed.
- **`jig-board` columns move by keyboard.** With `columnsMovable`, each column header starts with a move handle (a button named "Move column …", new theme classes `column-handle` and `column-handle-icon`, default icon `board-column-move`, overridable with `iconColumnMove`). Space or Enter picks the column up, Left/Right move it one place, Home/End to the ends, Space or Enter drop it and Escape or focus loss cancel; each step is announced, `columnMoved` fires once on the drop, the picked-up column carries `data-grabbed`, and the handle gets the focus back after the move is applied. The handle is also a pointer drag handle. `JigBoardColumnHarness` gains `handle` and `JigBoardHarness` `keyboardMoveColumn()`.
- **New `@awdlab/jig/board` entry with Kanban board model helpers.** `BoardColumn`, `BoardCard`, `applyBoardMove` and `applyBoardColumnMove` describe a board and apply card and column moves to plain arrays without mutating them.

**New `jig-board` control.** A Kanban board with pointer, touch (long press) and keyboard drag, a ghost, drop indicators and edge auto-scroll. Space picks a card up and Enter emits `cardClicked`. It emits `cardMoved`, and `columnMoved` when `columnsMovable` is set, without changing its inputs, marks columns over their soft `limit` with `data-over-limit`, and ships the `ThemeTemplate.board` scope with English and German strings. `focusCard(id)` focuses a card after the next render.

**Board theme parts and test harness.** The base, nova, shade and material themes style `jig-board` (scrolling columns, ghost, drop indicator, over-limit and grabbed states, snap scrolling on mobile), and `JigBoardHarness` drives it in Playwright tests.
- **`jig-board` columns can cap their cards behind a "Show more" button.** `BoardColumn.shown` sets how many cards a column renders at first and `showMoreStep` how many more each click reveals (`shown` when unset); the header and footer `count` stays the full total. The button is a `jigButton` with the new theme class `show-more`, labelled by the `board.showMore` translation or the new `labelShowMore` input (a string, or a function of the hidden count for a label that names it). Drops and keyboard moves land among the shown cards, so `cardMoved`'s `index` still counts from the top. `JigBoardColumnHarness` gains `showMoreButton`.
- **New `@awdlab/jig/chart` package with `jig-chart`.** A chart built on Chart.js that takes its colours and fonts from the jig theme. Datasets without colours get the theme's eight-colour series palette, `options` are Chart.js options merged over themed defaults, and the chart redraws when dark mode or the theme changes. `elementClicked` reports clicked data points, `instance` exposes the Chart.js chart, and the data is also offered to screen readers as a hidden table. Chart.js loads on first use.

**Chart theme parts.** `novaChart`, `shadeChart` and `materialChart` (from `@awdlab/jig/themes/<theme>/chart`) are added with `theme.with(...)`, and `ThemeTemplate.chart` types `pt` for the chart; the parts expose the theme as `--jig-chart-*` custom properties.

**`JigChartHarness`** drives `jig-chart` in Playwright tests.
- **Mask input and calendar take `describedBy`, date/time sections are announced by translated names, and the dropdown list stays inside its popover border.** `jig-mask-input` and `jig-calendar` gain a `describedBy` input that sets `aria-describedby` on the focusable input (e.g. a `jig-hint`'s `controlId`). Date/time mask sections are labelled "Hour", "Minute", "Day", … (German "Stunde", "Minute", "Tag", …) via the new `maskInput_segment_*` translations instead of their internal keys (`hour24`); custom segments keep their names. The base list box is `box-sizing: border-box`, and inside `jig-dropdown-list` the list follows the popover's radius and paints no background or shadow of its own, so its rows no longer cover the popover border in apps without a global border-box reset.
- **New `withRecurrence()` planner feature.** Expands items with a `RecurrenceRule` (from `ruleOf`) into one copy per occurrence in the visible range, shifting `start`/`end` of events and `due`/`start` of tasks while keeping their duration and wall-clock time across DST. Copies get the id `${masterId}::${occurrenceStart}` and carry `PlannerOccurrence` (`occurrenceOf`, `occurrenceStart`) so apps can apply an edit to one occurrence, the following ones or the whole series; `excluded` drops occurrences, and an invalid rule shows the item once instead of throwing. `isPlannerOccurrence(item)` tells an expanded copy from a plain item, and rules without `freq` leave the item unchanged.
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
- **`jig-menu` `toggle()` opens the menu, and `jig-select` copes with unknown and falsy values.** `JigMenu.toggle()` only read the popover state and never opened a closed menu; it now opens and closes like `show()` and `hide()`. A multiple `jig-select` no longer throws when its value holds an entry without a matching option: the entry is skipped in the display and stays in the value. Options with the value `''` or `0` are now displayed and marked selected in single mode (the trigger text, the `empty` state, `aria-selected` and the selected row), and the list box highlight scrolls to such an option.

**Select and dropdown popups are as tall as their content and flip when there is no room.** The positioning forced every shrinkable popup (select, dropdown list) to the full room around it, so a 4-option list was hundreds of pixels tall, and it sized before flip and shift ran. A popup now takes a definite height only when its content outgrows the room, and flip and shift decide the side from the minimum height before the final height is applied.

**Long select lists stay attached to their field when the popup has padding or a border.** A list sized to the room below or above grew by the popup's own padding and border, no longer fit either side, and flip fell back to the right side, shifted to the top of the viewport. The popup's height now leaves room for that chrome.

**A select list that flips above its field scrolls inside the room instead of overflowing.** A popup aligned to the bottom of its box (flipped above the field) hid its overflow from the height check, so a long list kept its full height, ran past the viewport and detached from the field.
- **The mouse wheel over `jig-board` cards scrolls the page and the board again.** The Nova, Shade and Material themes no longer set `overscroll-behavior: contain` on the column body, which kept wheel scrolling over a card from reaching the page or the board's columns.
- **`withAutoColorScheme()` renders dark mode on the server.** `ColorSchemeService` now reads its storage during SSR and puts the `dark` class on `<html>` when the stored preference is `'dark'`, so a cookie-backed storage gives flash-free dark mode without the inline `colorSchemeInitScript()` — useful under a CSP that forbids inline scripts. The built-in `localStorage` / `sessionStorage` storages still read nothing on the server, so their behaviour is unchanged.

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
