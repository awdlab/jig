Every planner item has a `type`. The type decides where the item sits in time,
what the user may do with it and how an edit is written back. The built-in
`event` and `task` types are registered exactly like your own, so anything they
do, a custom type can do too, and a built-in type can be replaced.

### Events and tasks

An **event** runs from `start` to an exclusive `end`. With `PlainDate` values it
is an all-day event; with `ZonedDateTime` values it is timed. A timed event that
spans several days is shown in the time grid, split at each midnight. Without an `end`, a date event
lasts one day and a timed event is a point in time.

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

### Templates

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
