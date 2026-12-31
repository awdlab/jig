`jig-planner` shows events and tasks from one or more calendars in a day, week, month, year or
agenda view, and lets people drag, resize and create items with the mouse, touch or the
keyboard. It lays out the items it is given and reports what the user does with them. **It
never changes your data:** edits are proposals your app applies, checks against a server or
ignores, which keeps recurring, shared and permission-checked items under your control.

### Basic Usage

Pass `items` and `calendars`, and bind `view` and `date` to control what is visible. `date`
is the day the view is anchored on; leave it unset to show today. The planner fills its host,
so give the host a height. All dates are [Temporal](https://tc39.es/proposal-temporal/docs/)
values: `PlainDate` for all-day items, `ZonedDateTime` for timed ones.

{{ demo: Demo_Planner_Basic }}

### Setup

The planner needs no third-party library, but its styles are not part of a theme's main
import. Add them to your theme with `with`; each built-in theme has its own list,
`novaPlanner`, `shadePlanner` or `materialPlanner`. With several add-on controls, add them in
one call: `nova.with(novaPlanner, novaEditor, novaChart)`.

```ts
import { provideJigControls } from '@awdlab/jig/api/ng';
import { nova } from '@awdlab/jig/themes/nova';
import { novaPlanner } from '@awdlab/jig/themes/nova/planner';

export const appConfig: ApplicationConfig = {
  providers: [provideJigControls({ theme: { preset: nova.with(novaPlanner) } })],
};
```

Browsers without native Temporal need the polyfill, loaded once before the app starts. With
server-side rendering, add the same import at the top of `server.ts`: Angular's `polyfills`
option in `angular.json` only reaches the browser bundle.

```bash
pnpm add temporal-polyfill
```

```ts
// main.ts
import 'temporal-polyfill/global';
```

### Header

`jig-planner-header` is the optional toolbar above a planner: a Today button, previous and
next buttons, the visible range as a title and a view switch. Pass the planner as `planner`,
usually through a template reference. `views` sets the views offered in the switch; a single
view hides it. To build your own header, call `step(-1)`, `step(1)`, `goToToday()` and
`showView(view)` on the planner, and read its `title()` for the visible range.

### Views and hours

`hiddenDays` leaves days out of the week and month views, for a work week. `dayStart` and
`dayEnd` limit the hours of the time grid, `slotDuration` sets the height of one row and
`scrollTime` the hour scrolled into view, also after paging, until the user scrolls. `firstDayOfWeek` changes where weeks start.

Days with more items than fit end in "+N more", which opens the full list. A month week shows as
many rows as its height allows, on screen and in print, or at most `maxMonthItems`. The all-day
part of the day and week views shows at most `maxAllDayItems` rows (3 by default). Both numbers
include the "+N more" row.

`doneLast` lists done tasks, and items of any type whose `state` reports `done`, after the open
ones of a day in the month and agenda views and in the "+N more" list.

{{ demo: Demo_Planner_Views }}

### Swiping

With `swipe` on, a sideways swipe on a touch screen pages the current view: the neighbouring day,
week, month, year or agenda length follows the finger and `date` changes once, when a swipe that
pages is released. `step()`, and with it the header's buttons, slides too.

- `swipe="full"` shows the neighbouring page with its items. The pages next to the shown one
  are rendered while the browser is idle, so have their items loaded.
- `swipe="grid"` leaves the items of the neighbouring page out and fills them in once the
  page has come to rest. Use it when pages hold many items.

A day or week that is wider than the planner, such as a week on a phone, scrolls sideways first; a
swipe that starts at its edge pages.

Neighbouring pages render your item templates as well, so avoid fixed `id`s in them. To swipe
your own content, use the [Swipe View](/components/swipe-view).

{{ demo: Demo_Planner_Swipe }}

### Agenda

The agenda lists the items of the next `agendaDays` days (30 by default) in time order,
grouped by day; days without items are left out. Clicking a date opens its day view. Items
can't be dragged in the agenda, but they still report clicks and keyboard actions.

{{ demo: Demo_Planner_Agenda }}

### Calendars

Every item belongs to a calendar. A calendar's `color` is a palette name (`primary`,
`secondary`, `accent`, `surface`, `info`, `success`, `warning`, `error`), which follows the
theme and dark mode, or any CSS colour. Set `visible: false` to hide a calendar's items.

`layout="columns"` gives every visible calendar its own column in the day and week views, so
schedules can be compared side by side. Dragging an item into another column moves it to that
calendar.

{{ demo: Demo_Planner_Calendars }}

### Events and tasks

Every item has a `type`, which decides where it sits in time, what the user may do with it
and how an edit is written back. The built-in `event` and `task` types are registered exactly
like your own, so a custom type can do anything they do, and a built-in type can be replaced.

An **event** runs from `start` to an exclusive `end`. With `PlainDate` values it
is an all-day event; with `ZonedDateTime` values it is timed. A timed event that
spans several days is shown in the time grid, split at each midnight. In the month view it is a bar
over its days, unless it is shorter than 24 hours: then it stays on the day it starts. Without an
`end`, a date event lasts one day and a timed event is a point in time.

A **task** is due on a day (`PlainDate`, inclusive) or at a time
(`ZonedDateTime`, shown as a marker). Give it a `start` to time-box it. `done`
strikes it through. The check circle emits `itemActionTriggered` with the
action `toggle`.

{{ demo: Demo_Planner_Tasks }}

### Custom types

A custom type is a `PlannerItemType`: a `span` function that tells the planner
where an item sits, plus optional flags and hooks.

| Member        | Purpose                                                                            |
| ------------- | ---------------------------------------------------------------------------------- |
| `type`        | The value of `item.type` the definition handles.                                   |
| `span`        | Returns the item's `PlannerSpan`: all-day, timed, or a `point`.                    |
| `movable`     | Whether the item can be dragged; a boolean or a function of the item.              |
| `resizable`   | Whether the item can be resized; points never can.                                 |
| `convertible` | Whether a drag may move the item between the all-day row and the time grid.        |
| `apply`       | Returns a copy of the item at a new span and calendar; used by `applyPlannerEdit`. |
| `label`       | The accessible name; defaults to title, time and calendar.                         |
| `state`       | Values exposed as `data-*` attributes on the item, for styling.                    |
| `stateLabel`  | A suffix for the accessible name, such as "done".                                  |
| `keyActions`  | Keyboard shortcuts on a focused item that emit `itemActionTriggered`.              |

Register types for one planner with the `itemTypes` input, or for every planner
in a scope with `providePlannerItemTypes(...)`. A type registered again under
the same name replaces the earlier one. Items with an unknown type are skipped,
with a warning in dev mode.

{{ demo: Demo_Planner_CustomType }}

### Item templates

Each item type renders through a template registered with `jigPlannerItemType`
inside the planner. Leave out `jigPlannerItemTypePlacement` to use one template
everywhere, or register one per placement:

- `timed`: a block in the time grid;
- `point`: a marker at a moment, such as a task due at a time;
- `all-day`: a bar in the all-day row or the month grid;
- `chip`: a timed item in the month grid.

A type without a template of its own uses the built-in event template. The item
element around your template provides the colour, focus ring, resize handles
and accessible name. The template context offers the item as `$implicit`, plus
`span`, `placement`, `calendar`, `timeLabel` and `action(name)`, which emits
`itemActionTriggered`.

{{ demo: Demo_Planner_Templates }}

### Editing

When the user drags, resizes or selects, the planner shows a preview and then emits what the
user asked for:

| Output                | When                                                                 |
| --------------------- | -------------------------------------------------------------------- |
| `itemMoved`           | An item was dropped somewhere else; carries `span` and `calendarId`. |
| `itemResized`         | An item's start or end was dragged; carries the new `span`.          |
| `rangeSelected`       | The user dragged across empty slots or days.                         |
| `slotClicked`         | The user clicked an empty slot or day.                               |
| `itemClicked`         | The user clicked an item or pressed Enter on it.                     |
| `dayClicked`          | The user clicked a day header, month day or year day.                |
| `itemActionTriggered` | An item template called `action(name)`, such as `toggle`.            |

`applyPlannerEdit(items, event)` returns a new list with the edited item
replaced, using the item type's `apply`. After an edit the preview stays in
place until `items` changes, so the item doesn't jump back while your app
saves.

{{ demo: Demo_Planner_Editing }}

### Mouse, touch and keyboard

- **Mouse**: drag an item to move it, drag its top or bottom edge to resize it,
  drag across empty slots to select a range. Moves snap to `snap` (15 minutes by
  default). Escape cancels a drag.
- **Touch**: press and hold an item or a slot to start a drag; a short touch
  scrolls as usual, or pages the view with `swipe` on.
- **Keyboard**: arrow keys move between slots and days, Shift with the arrow
  keys selects a range in the time grid, and Enter activates it. On an item,
  Shift with the arrow keys moves it and Shift+Alt with the arrow keys resizes
  it. The change is previewed until Enter emits it as one edit; Escape drops it.

Dragging near the edge of the time grid scrolls it.

Dragging a timed item into the all-day row makes it an all-day item, and
dragging an all-day item into the time grid gives it a time. Set
`convertible: false` on an item type to keep its items where they are.

### Read-only

`readonly` turns all editing off. Clicks are still reported, so a read-only
planner can still open details.

{{ demo: Demo_Planner_Readonly }}

### Features

Features extend the planner without changing it: recurring items, working hours, read-only
calendars, conflict checks and time-zone rules are plain objects with optional hooks that the
planner runs at the right moment. Register them for every planner in a scope with
`providePlanner`, or for one planner with the `features` input; provided features run first,
then the input's, each in the order given.

```ts
providers: [
  providePlanner(
    withWorkingHours({ start: '09:00', end: '17:00' }),
    withReadonlyCalendars(['holidays'])
  ),
];
```

- `withWorkingHours({ start, end, days, calendarId })` highlights working hours
  in the day and week views. Add it once per calendar with `calendarId` for
  per-person hours in the `columns` layout.
- `withReadonlyCalendars(ids)` rejects every edit that touches the given
  calendars: their items can't be moved or resized, nothing can be moved into
  them and no range can be selected in their columns.

{{ demo: Demo_Planner_Features }}

### Writing a feature

A `PlannerFeature` has an `id` and any of these hooks. Every hook must be pure:
the planner calls them inside computations whenever the inputs or the visible
range change.

| Hook             | Purpose                                                                       |
| ---------------- | ----------------------------------------------------------------------------- |
| `transformItems` | Rewrites the items before layout, e.g. expanding a series into occurrences.   |
| `guardEdit`      | Adjusts a proposed move, resize or create, or rejects it by returning `null`. |
| `decorations`    | Returns background bands for the visible range, such as busy time.            |
| `itemTypes`      | Item types the feature brings along.                                          |

Each hook gets a `PlannerRangeContext`: the view, the first visible day, the
day after the last, the time zone and the calendars.

A guard adjusts or rejects edits while the user drags: snap to a grid, keep items inside
working hours, or block calendars the user may not change; a rejected edit is shown as invalid
and is not emitted. It may change an edit's `span` or `calendarId`, but not its `action` or
`item`. It runs on every pointer move while dragging and once more before the
edit is emitted.

Decorations are drawn behind items. Their `kind` becomes a `data-decoration`
attribute for styling, and a `jigPlannerDecoration` template can render them.

### Recurring items

`withRecurrence({ ruleOf, excluded })` expands every item whose `ruleOf`
returns a `RecurrenceRule` (from `jig-recurrence-input`, or parsed from an
RRULE string with `parseRRule`) into one copy per occurrence in the visible
range. Items without a rule pass through unchanged.

- Each copy shifts `start`/`end` (events) or `due`/`start` (tasks) and keeps
  the item's duration. Only `start`, `end` and `due` are shifted, so custom
  item types must keep their times in those fields.
- Timed rules keep their wall-clock time across daylight saving changes in the
  rule's time zone; a time the change skips moves forward, and the repeated
  hour of the fall-back stays two occurrences. All-day rules stay on whole days.
- `excluded(item)` lists occurrences to leave out: a `ZonedDateTime` by its
  instant, a `PlainDate` every occurrence on that day.
- A rule without `freq` ("does not repeat") leaves the item as it is. An
  invalid rule, or a `ruleOf` that throws, shows the item once instead of
  throwing.

Every copy has the id `` `${masterId}::${occurrenceStart}` `` and carries
`PlannerOccurrence`: `occurrenceOf` (the master's id) and `occurrenceStart`
(the start the rule produced). When the user moves, resizes or ticks a copy,
the planner emits the copy; read `occurrenceOf` and `occurrenceStart` to
decide whether to change this occurrence, the following ones or the whole
series; `isPlannerOccurrence(item)` tells a copy from a plain item.
`applyPlannerEdit` edits the copy in an expanded list and never the
master: called on your list of masters, an occurrence edit changes nothing.

```ts
providePlanner(
  withRecurrence({
    ruleOf: item => {
      const { rrule, start } = item as MyEvent;
      if (!rrule) return undefined;
      const parsed = parseRRule(rrule, { start });
      return parsed.ok ? parsed.rule : undefined;
    },
    excluded: item => (item as MyEvent).exdates ?? [],
  })
);
```

{{ demo: Demo_Planner_Recurrence }}

### Locale and time zones

Dates and times are formatted with `Intl` in the planner's `locale`, which defaults to the
active jig language. The planner's own strings follow the active jig language (see the i18n
tab), so the two can differ; the demo keeps them in step.

{{ demo: Demo_Planner_I18n }}

Timed items are shown in the planner's `timeZone`, which defaults to the browser's. An item in
another time zone is converted for display; edits are emitted in the planner's time zone. Days
that change to or from daylight saving time keep their wall-clock hours.
