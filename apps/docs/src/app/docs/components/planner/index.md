`jig-planner` shows events and tasks from one or more calendars in a day, week, month, year or
agenda view, and lets people drag, resize and create items with the mouse, touch or the
keyboard. It lays out the items it is given and reports what the user does with them. **It
never changes your data.** Your app or a feature decides what happens next.

- **Items** are plain objects with an `id`, a `type` and a `calendarId`. The built-in types
  are `event` and `task`; you can add your own, see [Item Types](/components/planner/item-types).
- **Edits are proposals.** Dragging, resizing and selecting emit `itemMoved`, `itemResized`
  and `rangeSelected`; you apply them, see [Editing](/components/planner/editing).
- **Features** extend the planner without changing it: recurring items, working hours,
  permissions, see [Features](/components/planner/features).

### Basic Usage

Pass `items` and `calendars`, and bind `view` and `date` to control what is visible. `date`
is the day the view is anchored on; leave it unset to show today. The planner fills its host,
so give the host a height. All dates are [Temporal](https://tc39.es/proposal-temporal/docs/)
values: `PlainDate` for all-day items, `ZonedDateTime` for timed ones.

{{ demo: Demo_Planner_Basic }}

### Header

`jig-planner-header` is the optional toolbar above a planner: a Today button, previous and
next buttons, the visible range as a title and a view switch. Pass the planner as `planner`,
usually through a template reference. `views` sets the views offered in the switch; a single
view hides it. To build your own header, call `step(-1)`, `step(1)`, `goToToday()` and
`showView(view)` on the planner, and read its `title()` for the visible range.

### Views and hours

`hiddenDays` leaves days out of the week and month views, for a work week. `dayStart` and
`dayEnd` limit the hours of the time grid, `slotDuration` sets the height of one row and
`scrollTime` the hour scrolled into view. `firstDayOfWeek` changes where weeks start.

{{ demo: Demo_Planner_Views }}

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

### Locale and time zones

Dates and times are formatted with `Intl` in the planner's `locale`, which defaults to the
active jig language. The planner's own strings follow the active jig language (see the i18n
tab), so the two can differ; the demo keeps them in step.

{{ demo: Demo_Planner_I18n }}

Timed items are shown in the planner's `timeZone`, which defaults to the browser's. An item in
another time zone is converted for display; edits are emitted in the planner's time zone. Days
that change to or from daylight saving time keep their wall-clock hours.
