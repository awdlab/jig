The planner is styled by jig's theme system, like every jig control. Its styles
live in `@awdlab/jig-themes/planner`, a framework-free package with planner parts
for the Nova, Shade and Material themes.

### Adding the planner to a theme

`withPlanner(theme)` returns the theme with the planner parts added. It
recognises the built-in themes by name; for your own theme, pass the parts to
add:

```ts
import { withPlanner, plannerNovaParts } from '@awdlab/jig-themes/planner';

provideJigControls({ theme: { preset: withPlanner(nova) } });
provideJigControls({ theme: { preset: withPlanner(myTheme, plannerNovaParts) } });
```

Parts with the same scope as an existing part replace it, so you can also pass
parts of your own built with `createThemePart` and the planner templates from
`@awdlab/jig-themes/planner/templates`.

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
