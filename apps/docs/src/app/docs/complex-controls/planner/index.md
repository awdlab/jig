The planner shows items in a day, week, month, year or agenda view. It lays out
events that start together side by side, nests a later event over a longer one,
splits multi-day timed events at midnight, puts all-day items in their own row,
and collapses busy month days behind a "+N more" button.

### Basic Usage

Pass `items` and `calendars`, and bind `view` and `date` to control what is
visible. `date` is the day the view is anchored on; leave it unset to show
today. The header is optional and drives the planner through its public API:
`step()`, `goToToday()` and `showView()`.

{{ demo: Demo_Planner_Basic }}

### Views and hours

`hiddenDays` leaves days out of the week and month views, for a work week.
`dayStart` and `dayEnd` limit the hours of the time grid, `slotDuration` sets
the height of one row and `scrollTime` the hour scrolled into view.
`firstDayOfWeek` changes where weeks start.

{{ demo: Demo_Planner_Views }}

### Agenda

The agenda lists the items of the next `agendaDays` days (30 by default) in
time order, grouped by day; days without items are left out. Clicking a date
opens its day view. Items can't be dragged in the agenda, but they still report
clicks and keyboard actions.

{{ demo: Demo_Planner_Agenda }}

### Calendars

Every item belongs to a calendar. A calendar's `color` is a palette name
(`primary`, `secondary`, `accent`, `surface`, `info`, `success`, `warning`,
`error`), which follows the theme and dark mode, or any CSS colour. Set
`visible: false` to hide a calendar's items.

`layout="columns"` gives every visible calendar its own column in the day and
week views, so schedules can be compared side by side. Dragging an item into
another column moves it to that calendar.

{{ demo: Demo_Planner_Calendars }}

### Tasks

Tasks are due on a day (`PlainDate`, inclusive) or at a time
(`ZonedDateTime`). With a `start`, a task becomes a block like an event. Ticking
the check circle emits `itemActionTriggered` with the action `toggle`; the
planner leaves it to you to update `done`.

{{ demo: Demo_Planner_Tasks }}

### Editing

Drag an item to move it, drag its edge to resize it, and drag across empty
slots to select a range. On touch, press and hold to start a drag. The planner
shows a preview while dragging and emits the result when you let go; apply it
with `applyPlannerEdit` or your own code. See [Editing](/complex-controls/planner-editing).

{{ demo: Demo_Planner_Editing }}

### Templates

Register a template for an item type with `jigPlannerItemType`, for all
placements or only some: `timed` blocks, `point` markers, `all-day` bars and
month `chip`s. A `#dayHeader` template replaces the day headers of the day and
week views.

{{ demo: Demo_Planner_Templates }}

### Read-only

`readonly` turns off moving, resizing and selecting; clicks are still
reported. `drillDown` controls whether clicking a day opens its day view, and
`nowIndicator` whether the current time is marked.

{{ demo: Demo_Planner_Readonly }}
