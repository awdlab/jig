The planner does not change your items. When the user drags, resizes or
selects, it shows a preview and then emits what the user asked for. Your app
applies it, checks it against a server, or ignores it. This keeps recurring,
shared and permission-checked items under your control.

### Outputs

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
  scrolls as usual.
- **Keyboard**: arrow keys move between slots and days, Shift with the arrow
  keys selects a range in the time grid, and Enter activates it. On an item,
  Shift with the arrow keys moves it and Shift+Alt with the arrow keys resizes
  it. The change is previewed until Enter emits it as one edit; Escape drops it.

Dragging near the edge of the time grid scrolls it.

### Moving between all-day and timed

Dragging a timed item into the all-day row makes it an all-day item, and
dragging an all-day item into the time grid gives it a time. Set
`convertible: false` on an item type to keep its items where they are.

### Rules and permissions

Use a feature's `guardEdit` to adjust or reject edits while the user drags:
snap to a grid, keep items inside working hours, or block calendars the user
may not change. A rejected edit is shown as invalid and is not emitted. See
[Features](/complex-controls/planner-features).

### Read-only

`readonly` turns all editing off. Clicks are still reported, so a read-only
planner can still open details.

{{ demo: Demo_Planner_Readonly }}
