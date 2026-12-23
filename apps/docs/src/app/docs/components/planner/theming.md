The planner is styled by jig's theme system, like every jig control. Its parts live in
`@awdlab/jig/themes/nova/planner`, `.../shade/planner` and `.../material/planner`; the
[Setup](/components/planner#setup) section adds them to your theme.

### Your own parts

Add parts after the theme's list to change the look; a part replaces the theme's part of the
same scope:

```ts
provideJigControls({ theme: { preset: nova.with(novaPlanner, myPlannerStyles) } });
```

Build them with `createThemePart` and the planner templates from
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

### Swiping

| Property                       | Default                            | Meaning                                                       |
| ------------------------------ | ---------------------------------- | ------------------------------------------------------------- |
| `--jig-planner-swipe-duration` | `250ms`                            | How long a month glides to its place; a fast flick is faster. |
| `--jig-planner-swipe-easing`   | `cubic-bezier(0.25, 0.75, 0.4, 1)` | The easing of that movement.                                  |

The planner carries `data-swiping` while the months move. Nothing glides under
`prefers-reduced-motion: reduce`.

### Styling items

Item elements carry `data-type`, `data-placement`, `data-calendar` and the
values of their type's `state` as `data-*` attributes, for example `data-done`
on completed tasks. Use them with `pt` or plain CSS to style items by state.
