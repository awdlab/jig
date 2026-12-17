The planner is styled by jig's theme system, like every jig control. Its styles
live next to each built-in theme's other parts, in
`@awdlab/jig/themes/nova/planner`, `.../shade/planner` and `.../material/planner`.

### Adding the planner to a theme

`theme.with(...)` returns the theme with the planner parts added; a part replaces the
theme's part of the same scope. Each built-in theme ships its list; add your own parts after it to change the
look:

```ts
import { novaPlanner } from '@awdlab/jig/themes/nova/planner';

provideJigControls({ theme: { preset: nova.with(novaPlanner) } });
provideJigControls({ theme: { preset: nova.with(novaPlanner, myPlannerStyles) } });
```

Build your own parts with `createThemePart` and the planner templates from
`@awdlab/jig/themes/templates/planner` and `@awdlab/jig/themes/templates/planner-header`.

### Calendar colours

A calendar's `color` is either a palette name or a CSS colour. Palette names
(`primary`, `secondary`, `accent`, `surface`, `info`, `success`, `warning`,
`error`) map to theme colours and follow dark mode. Any other value is used as
it is, through the `--jig-planner-color` custom property on each item.

### Sizes

The base part exposes the planner's dimensions as custom properties you can set
on `jig-planner` or any ancestor:

| Property                            | Default    | Meaning                                                            |
| ----------------------------------- | ---------- | ------------------------------------------------------------------ |
| `--jig-planner-gutter`              | `4rem`     | Width of the time labels.                                          |
| `--jig-planner-slot-height`         | `1.5rem`   | Height of one `slotDuration` row.                                  |
| `--jig-planner-column-min`          | `7rem`     | Narrowest day column before scrolling.                             |
| `--jig-planner-calendar-column-min` | `5.5rem`   | Narrowest calendar column in `columns` layout.                     |
| `--jig-planner-lane-height`         | `1.375rem` | Height of an all-day or month bar.                                 |
| `--jig-planner-month-day-header`    | `1.75rem`  | Height of the day number in a month cell.                          |
| `--jig-planner-point-height`        | `1.375rem` | Height of a point item (an event without an end) in the time grid. |

### Styling items

Item elements carry `data-type`, `data-placement`, `data-calendar` and the
values of their type's `state` as `data-*` attributes, for example `data-done`
on completed tasks. Use them with `pt` or plain CSS to style items by state.
