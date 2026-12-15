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

### Example: recurring events

Recurrence is not part of the planner. This feature expands events that carry
a `rule` from `jig-recurrence-input` with `expandRecurrence`, so only the
occurrences in the visible range are created.

{{ demo: Demo_Planner_Recurrence }}
