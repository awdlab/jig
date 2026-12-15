# Planner core and themes: design

Date: 2026-12-15 · Status: draft for review · Project 2 of 3 (recurrence-input is PR #76; extensions come after this)

## 1. Goal

A Google-Calendar-style planner with day, week, month and year views. Its built-in item kinds are **events** and **tasks**. One core serves private planning, shared family calendars and work scheduling. The differences between those uses live in extensions and customization, not in the core.

The core is **dumb**. It lays out items, renders them through kind templates and reports user intent. It never mutates data, and it carries no scheduling, permission or recurrence logic.

## 2. Decisions

The user decided:

| #   | Decision                                                                                                                                        |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | Own packages `@awdlab/jig-planner` (Angular) and `@awdlab/jig-planner-themes` (framework-free TS), with their own docs section.                 |
| D2  | Calendars are core: `calendars` input (`id`, `name`, `color`, `visible`), every item has `calendarId`, optional one-column-per-calendar layout. |
| D3  | Dates are Temporal: `PlainDate` for all-day, `ZonedDateTime` for timed. `temporal-polyfill` is an optional peer.                                |
| D4  | Recurrence is an extension; it expands rules into plain items before they reach the core.                                                       |
| D5  | The API is designed for all three uses at once (private, family, work); none is prioritized.                                                    |
| D6  | Tasks have a due date or time, plus an optional start that turns them into a timed block.                                                       |
| D7  | Year view shows 12 mini month grids with calendar-coloured markers; a click drills down.                                                        |
| D8  | `ThemeTemplate` becomes an `interface`; planner-themes augments it; users compose with `withPlanner(nova)`.                                     |
| D9  | The first PR has all four views, full layout **and** drag-move, resize and drag-to-create.                                                      |
| D10 | Edits are emit-only: the core previews the change, emits it, and the app writes it back.                                                        |
| D11 | Item kinds come from a registry; event and task are registered the same way a custom kind is.                                                   |
| D12 | Extensions are a provider pipeline: `providePlanner(withX(), …)` with item transforms, edit guards and decorations.                             |

## 3. Packages

```
packages/planner/            @awdlab/jig-planner
  src/
    planner/                 JigPlanner component, views, layout engines
    kinds/                   kind registry + built-in event and task kinds
    features/                providePlanner(), PlannerFeature types, pipeline runner
    temporal/                Temporal helpers (range math, week start, snapping); no Temporal at import time
    header/                  optional JigPlannerHeader (today, prev/next, title, view switch)
packages/planner-themes/     @awdlab/jig-planner-themes
  src/
    templates/{name}/        createControlTemplate(...) per planner part
    base|nova|shade|material/{name}/   createThemePart(...)
    index.ts                 withPlanner(theme), plus per-theme part arrays
```

- `@awdlab/jig-planner` peer-depends on `@awdlab/jig` and `@awdlab/jig-themes`. `temporal-polyfill` is an optional peer.
- `@awdlab/jig-planner-themes` depends on `@awdlab/jig-themes` only. It has no Angular, so a future Solid port can share it.
- Temporal setup is reused from recurrence-input: `tsconfig` `lib` includes `esnext.temporal`, and the polyfill is loaded in the test-wrapper and in docs SSR.

## 4. Data model

```ts
type PlannerTime = Temporal.PlainDate | Temporal.ZonedDateTime;

interface PlannerCalendar {
  id: string;
  name: string;
  color: string; // a theme colour name ('primary', …) or any CSS colour
  visible?: boolean; // default true; the core hides items of invisible calendars
}

interface PlannerItem {
  id: string;
  kind: string; // 'event' | 'task' | custom
  calendarId: string;
  title?: string;
  [key: string]: unknown; // kind-specific fields
}

interface PlannerEvent extends PlannerItem {
  kind: 'event';
  start: PlannerTime;
  end?: PlannerTime; // exclusive; missing = point (all-day single day or a timed marker)
  location?: string;
}

interface PlannerTask extends PlannerItem {
  kind: 'task';
  due: PlannerTime;
  start?: PlannerTime; // set = timed block from start to due
  done?: boolean;
}
```

The core never reads kind fields directly. Each kind supplies a `span(item)` that returns a `PlannerSpan`:

```ts
type PlannerSpan =
  | { allDay: true; start: Temporal.PlainDate; end: Temporal.PlainDate } // end exclusive
  | { allDay: false; start: Temporal.ZonedDateTime; end: Temporal.ZonedDateTime }
  | { point: Temporal.ZonedDateTime }; // timed marker (task due at 14:00)
```

- An event's span is `start`/`end`. A task's span is `start`→`due` when it has a start, otherwise a point (a timed `due`) or a one-day all-day chip (a `PlainDate` `due`).
- Mixing `PlainDate` and `ZonedDateTime` within one item is invalid and raises a dev-mode warning.
- `ZonedDateTime` values are shown in the planner's `timeZone` (§5). The core converts them only for display.

## 5. Component API (`jig-planner`)

Inputs and models:

| Name                                                          | Type                                          | Notes                                                                                                                       |
| ------------------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `items`                                                       | `input<readonly PlannerItem[]>`               | Already expanded (recurrence happens upstream or in a feature).                                                             |
| `calendars`                                                   | `input<readonly PlannerCalendar[]>`           | Items whose `calendarId` matches no calendar render in a neutral colour, with a dev warning.                                |
| `view`                                                        | `model<'day' \| 'week' \| 'month' \| 'year'>` | `@default 'week'`                                                                                                           |
| `date`                                                        | `model<Temporal.PlainDate>`                   | The anchor date. Defaults to today in `timeZone`, resolved lazily.                                                          |
| `timeZone`                                                    | `input<string>`                               | Display zone. Defaults to `Temporal.Now.timeZoneId()`. Showing extra zones is an extension.                                 |
| `locale`                                                      | `input<string>`                               | Defaults to the app locale; used for `Intl` formatting.                                                                     |
| `weekStart`                                                   | `input<1..7>`                                 | Defaults to the locale's first day (`Intl.Locale#getWeekInfo` where available, else 1).                                     |
| `days`                                                        | `input<number>`                               | The number of days in the week view. `@default 7`. Set it to 5 for a work week; set `hiddenDays` to hide specific weekdays. |
| `hiddenDays`                                                  | `input<number[]>`                             | ISO weekdays to hide in week and month views.                                                                               |
| `layout`                                                      | `input<'stacked' \| 'columns'>`               | `columns` = one sub-column per visible calendar in day and week views (D2). `@default 'stacked'`                            |
| `slotDuration`                                                | `input<Temporal.Duration \| string>`          | The grid row size. `@default 'PT30M'`                                                                                       |
| `snap`                                                        | `input<Temporal.Duration \| string>`          | The drag and resize granularity. `@default 'PT15M'`                                                                         |
| `dayStart` / `dayEnd`                                         | `input<Temporal.PlainTime \| string>`         | The visible hour range of the time grid. `@default '00:00'` / `'24:00'`                                                     |
| `scrollTime`                                                  | `input<Temporal.PlainTime \| string>`         | The time scrolled into view on first render. `@default '08:00'`                                                             |
| `readonly`                                                    | `input(false, booleanAttribute)`              | Disables move, resize and create; clicks still emit.                                                                        |
| `maxMonthItems`                                               | `input<number>`                               | Bars per day cell before "+N more". Unset = as many as fit.                                                                 |
| `templateSlot` / `templateDayHeader` / `templateAllDayHeader` | template inputs                               | Override the cell chrome. Item rendering comes from kinds (§6), not from these.                                             |

Outputs:

| Name                       | Payload                                                                                            |
| -------------------------- | -------------------------------------------------------------------------------------------------- |
| `viewChange`, `dateChange` | from the models                                                                                    |
| `visibleRangeChange`       | `{ start: PlainDate; end: PlainDate }`, end exclusive. Apps fetch items for this range.            |
| `slotClicked`              | `{ start: PlannerTime; end: PlannerTime; calendarId?: string }`                                    |
| `rangeSelected`            | same shape: drag-to-create or a keyboard range selection                                           |
| `itemClicked`              | `{ item; event: Event }`                                                                           |
| `itemMoved`                | `{ item; span: PlannerSpan; calendarId: string }`: the proposed new placement                      |
| `itemResized`              | `{ item; span: PlannerSpan }`                                                                      |
| `dayClicked`               | `{ date: PlainDate }`: a month or year day header; by default it also sets `view='day'` and `date` |

All edit outputs pass through the feature pipeline's edit guards first (§8). A vetoed edit snaps back and emits nothing.

`jig-planner-header` is an optional, separate component (`[planner]="plannerRef"`). It shows Today, prev/next, a localized range title and a view switcher built from `jig-button-group`. Apps that want their own toolbar skip it and drive the `view`/`date` models directly.

## 6. Item kinds

```ts
interface PlannerKind<T extends PlannerItem = PlannerItem> {
  kind: string;
  span(item: T): PlannerSpan;
  movable?: boolean | ((item: T) => boolean); // default true
  resizable?: boolean | ((item: T) => boolean); // default true for spans, false for points
  toSpan?(item: T, span: PlannerSpan): Partial<T>; // a helper apps may use to write an emitted span back
  label(item: T, ctx: PlannerLabelCtx): string; // the accessible name ("Standup, 09:00–09:15, Work")
}
```

Templates are registered per kind and per **placement**: `timed` (a block in the time grid), `allDay` (the all-day row and month bars), `point` (a timed marker), `year` (a marker in the mini grid; optional), and `preview` (the popover; optional, wired by an extension or the app).

- Registration in code: `providePlannerKinds(eventKind, taskKind, myKind)`.
- Registration in a template: `<ng-template jigPlannerKind="task" placement="timed" let-item let-span="span">`. A template override for a registered kind replaces only that placement's template.
- `providePlanner()` registers `eventKind` and `taskKind` by default. Re-registering a kind name replaces it, which is how built-ins are customized.
- The built-in task templates render a check mark for `done`. Ticking it emits `itemClicked`; there is no `taskToggled` output, because changing data is the app's job.

## 7. Views and layout

All layout is pure TypeScript in `planner/layout/*.ts`. It is unit-tested without Angular and produces positioned boxes that the views render.

- **Time grid (day and week).** It has a header row, an all-day row and a scrollable time body. Overlapping timed spans are clustered; each cluster gets greedy column packing, and boxes expand right into free columns (the Google Calendar look). Points render as fixed-height markers that take part in packing. In the `columns` layout each day splits into one sub-column per visible calendar, and packing runs per sub-column. A now-indicator line is drawn in `timeZone`. Spans crossing midnight are split into per-day segments that share the item identity, with continuation markers.
- **All-day row and month view.** Multi-day bars get lanes by greedy interval assignment per week row and are clipped at week boundaries with continuation markers. Timed items in month view render as compact chips (a dot plus the time). When a cell overflows, a "+N more" button opens a `jig-popover` with the day's full list.
- **Year view.** Twelve mini month grids. Each day shows up to 3 calendar-coloured dots, deduplicated by calendar, plus an overflow ring. Hover or focus shows a tooltip with the count. Clicking a day emits `dayClicked` and drills into the day view. The planner reuses jig-calendar's grid structure as a template, not its `Date`-based code.
- **Responsiveness.** Below a container-width threshold (`elementSizeSignal`) the week view falls back to a 3-day view. This is a theme-tunable variable, not a hard-coded breakpoint.

## 8. Editing (part of the first PR)

- **Move.** Pointer drag via `jigDrag`. A ghost preview snaps to `snap` (time grid) or to whole days (month, all-day row). Dragging between calendar sub-columns changes `calendarId`. Dragging between the all-day row and the time grid converts the span type (`PlainDate` ↔ `ZonedDateTime`, keeping the duration where it makes sense, with a default of 1h); a kind can disable this.
- **Resize.** Handles at the end of timed blocks (and at the start, for a symmetric feel) and at both ends of multi-day bars. Points are not resizable.
- **Create.** Dragging over empty slots emits `rangeSelected`; a click emits `slotClicked`. The planner never creates items itself.
- **Auto-scroll** while dragging near the time-body edges uses `jigDragScroll`.
- **Keyboard parity.** Focus an item, then Alt+Arrow moves it by one snap (or one day) and Alt+Shift+Arrow resizes it. Each step updates the preview, Enter commits (emits) and Escape cancels. A polite live region announces the new time.
- **Edit guards.** Before emitting, the core runs `feature.guardEdit(edit)`, which returns the edit, an adjusted edit or `null` to veto. Guards also run during the preview, so a vetoed position shows as "not allowed" (`data-invalid`).
- After an emit the preview stays at the new place until `items` changes or a short timeout passes, so optimistic and server-backed apps both look right without flicker. **The timeout value is open.**

## 9. Features (extension hooks)

```ts
interface PlannerFeature {
  id: string;
  transformItems?(items: readonly PlannerItem[], ctx: PlannerRangeCtx): readonly PlannerItem[]; // runs in order before layout
  guardEdit?(edit: PlannerEdit, ctx: PlannerCtx): PlannerEdit | null;
  decorations?(ctx: PlannerRangeCtx): readonly PlannerDecoration[]; // background bands: working hours, busy blocks, holidays
  kinds?: readonly PlannerKind[];
}
providePlanner(...features: PlannerFeature[]): EnvironmentProviders | Provider[];
```

- `PlannerRangeCtx` holds the visible range, `timeZone`, the calendars and the view, all as signals or values read inside a `computed`. Features stay pure functions, which keeps SSR safe.
- `PlannerDecoration` is `{ span; calendarId?; kind: string; label? }`. Decorations render behind items through a decoration template registered the same way kinds are.
- The planner reads features from DI. A planner-level `features` input adds per-instance features on top of the DI ones.
- The first PR ships the pipeline plus one tiny demo feature (`withWorkingHours()`) to prove decorations work. Recurrence, conflicts, time zones and permissions are project 3.

## 10. Theming

- `packages/themes/src/templates/index.ts`: `ThemeTemplate` becomes `export interface ThemeTemplate { … }`. `ControlName = keyof ThemeTemplate` keeps working. This is a non-breaking change released as a patch to `@awdlab/jig-themes`.
- `@awdlab/jig-planner-themes/templates` declares `declare module '@awdlab/jig-themes/templates' { interface ThemeTemplate { planner: …; plannerTimeGrid: …; plannerMonth: …; plannerYear: …; plannerItem: …; plannerHeader: … } }`. `injectThemeTemplate`, `pt` and `ptDep` typing then work unchanged.
- `withPlanner(theme)` returns `{ ...theme, parts: [...theme.parts, ...plannerParts[theme.name]] }`. Parts are picked by theme name, or passed explicitly with `withPlanner(myTheme, plannerNovaParts)` for custom themes. Planner kinds and colours (`kinds.plannerItem = ['filled', 'outlined', 'minimal']`) merge into `meta`.
- Calendar colours: each item box gets `--jig-planner-color` from its calendar. A theme colour name maps to that theme's palette token, so dark mode and high contrast follow it. Theme parts derive the background, border and text colour from that variable.
- Host state is `data-*` only: `data-view`, `data-layout`, `data-dragging`, `data-invalid`, `data-done`, `data-all-day`.

## 11. Accessibility

- The month and year views are `role="grid"` with roving focus over days (`jig-roving-group`).
- The time grid is a `role="grid"` whose rows are slots and whose columns are days or calendars. Items are focusable buttons inside cells, with `label()` as the accessible name. Arrow keys move between slots and Tab enters the items of the focused day.
- Drag operations always have the keyboard path from §8. Announcements go through one polite live region per planner.
- Colour is never the only signal: calendar names appear in labels and tooltips, and `done` uses a check mark as well as a strike-through.

## 12. Docs, harness and tests

- **Docs.** The docs app gets a new top-level "Planner" section next to Components, with pages Overview, Views, Items & kinds, Calendars, Editing, Features, Theming and API. There is a playground plus demos for private planner, family calendars (the columns layout) and a work week with working hours. Demos live in `apps/docs/src/app/demos/planner/` with the usual naming.
- **Harness.** `JigPlannerHarness` (plus `JigPlannerItemHarness`) in `packages/playwright/src/planner/`, exported from the package. It covers `getItemByIndex`, `dragItemTo(item, slot)`, `resizeItem`, `selectRange` and `getVisibleRange`.
- **Test-wrapper.** A `planner: () => import('@awdlab/jig-planner')` registry entry, with the Temporal polyfill already loaded.
- **Unit tests (Vitest).** The layout engines (overlap packing, lanes, midnight splitting, DST days of 23 and 25 hours, hidden days), span conversion, snapping and the pipeline order.
- **E2E (Playwright, `TZ=UTC`, plus one DST case using an explicit `timeZone` input).** Render each view, drag, resize, create, keyboard editing, a guard veto, the columns layout and screenshots for all four themes.

## 13. Risks

- **The Temporal ↔ `Date` boundary with jig-calendar.** The planner does its own Temporal math and does not use the calendar's `Date` helpers. Formatting goes through `Intl.DateTimeFormat`. Whether it accepts polyfilled Temporal objects in every engine must be checked early; if not, convert to epoch ms when formatting.
- **PR size (D9).** Layout plus drag in one PR is large. The plan should order tasks so that each view's layout and rendering merges before the drag work, inside the same branch.
- **Performance.** The month view with hundreds of items and the year view with thousands of dots. Layout is computed once per range change, and the year view renders dots per day, not per item.
- **The module augmentation footgun.** When `@awdlab/jig-planner-themes/templates` is not imported, typed `pt` for planner parts silently degrades. `@awdlab/jig-planner` re-exports a type-only import of it so the augmentation always applies.

## 14. Out of scope for project 2

Recurrence expansion and editing ("this / following / all"), conflict detection, multi-time-zone gutters, permissions, attendees and free/busy lookup, resource or room views, item detail editors and dialogs, agenda or list views, virtual scrolling of the year view, and printing.

## 15. Open points for review

1. Is `jig-planner-header` a separate component (proposed) or built into the planner behind a `header` input?
2. The preview linger timeout after an emit (§8): a fixed timeout, or wait for the next `items` change only?
3. Should an agenda or list view be added to the view union now (so the API is future-proof), even though it is not built yet?

## 16. Review resolutions (builder check, 2026-12-15)

I took these decisions while working unattended. Each one is also listed in `docs/superpowers/planner-open-questions.md` so it can be revisited.

- **"Kind" becomes "type".** `PlannerItem.kind` would collide with `JigBase.kind`, the theme variant input, both in the docs and on the API surface. Items therefore carry `type`, and the registry is `PlannerItemType` / `providePlannerItemTypes()` / `*jigPlannerItemType`. D11 is unchanged in substance.
- **Generic items.** The component is `JigPlanner<T extends PlannerItem = PlannerItem>`. `PlannerItem` has no index signature, so consumer interfaces just extend it.
- **`PlannerEdit`** is `{ action: 'move' | 'resize' | 'create'; item?: T; span: PlannerSpan; calendarId?: string }`.
  - Guards run for move, resize and create (`rangeSelected`), not for clicks.
  - A guard may adjust `span` and `calendarId`, but not `action` or `item`. The live preview shows the adjusted edit.
  - A `null` from a guard marks the preview `data-invalid`, and the drop emits nothing.
- **Drag.** The planner uses its own pointer handling instead of `jigDrag`.
  - Mouse and pen start after 4px of movement. Touch starts after a 400ms long-press, so the time body can still scroll by touch.
  - Escape and `pointercancel` cancel a drag.
  - Edge auto-scroll is the planner's own: the time body scrolls while the pointer is within 40px of its top or bottom edge.
- **Grid keyboard navigation** is implemented in the planner, because `jigRovingGroup` is 1-D only.
- **Template registration:** `<ng-template jigPlannerItemType="task" jigPlannerItemTypePlacement="timed" let-item>`, with a static `ngTemplateContextGuard`.
- **`convertible?: boolean | (item) => boolean`** on `PlannerItemType` controls conversion between the all-day row and the time grid. `@default true`.
- **The preview lingers** after an emit until `items` changes, or for at most 1500ms. When the app does not apply the edit, the item snaps back.
- **`date` is `model<Temporal.PlainDate | undefined>()`**; the anchor is `date() ?? today`.
  - The today mark and the now line render only after the first browser render, so SSR markup does not depend on the server clock.
  - `timeZone` defaults to the browser zone.
- **Temporal values** in signals use `equal: (a, b) => a.equals(b)`. Type checks use `Symbol.toStringTag` (brand) instead of `instanceof`.
- **Calendar colours.** A palette name (`primary`, `secondary`, `accent`, `surface`, `info`, `success`, `warning`, `error`) sets a `color-*` theme class, whose CSS sets `--planner-color` from the palette. Any other string is written inline as `--planner-color`.
- **`days` is dropped** in favour of `hiddenDays`; a work week is `[6, 7]`. The responsive 3-day fallback is dropped too: day columns get a minimum width and the time grid scrolls horizontally.
- **The task `due` date is inclusive.** A `PlainDate` task spans `start ?? due` up to the day after `due`.
- **`dayClicked` navigates** unless `drillDown` is `false`. `@default true`.
- **The keyboard path has no commit step.** Every Shift+Arrow press moves the focused item and every Shift+Alt+Arrow press resizes it; each press emits at once. Enter and Space emit `itemClicked`.
- **Template inputs** live in a `PlannerTemplates` base class. The harness is `packages/playwright/src/components/planner.ts`.
- **The theme augmentation** is loaded by a side-effect import in a hand-written `typed.d.ts`, the same pattern as the themes' `nova/typed.d.ts`.
