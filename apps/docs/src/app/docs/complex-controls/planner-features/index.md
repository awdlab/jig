Features extend the planner without changing it. Recurring items, working hours,
read-only calendars, conflict checks and time-zone rules are all features: plain
objects with optional hooks that the planner runs at the right moment.

### Providing features

Register features for every planner in a scope with `providePlanner`, or for
one planner with the `features` input. Provided features run first, then the
input's, each in the order given.

```ts
providers: [
  providePlanner(
    withWorkingHours({ start: '09:00', end: '17:00' }),
    withReadonlyCalendars(['holidays'])
  ),
];
```

### Built-in features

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

A guard may change an edit's `span` or `calendarId`, but not its `action` or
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
