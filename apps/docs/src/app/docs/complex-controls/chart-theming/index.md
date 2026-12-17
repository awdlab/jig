Chart.js draws on a canvas, so CSS can't style it directly. The chart theme
instead exposes its values as custom properties on `jig-chart`; the control reads
them, hands them to Chart.js and redraws when they change, for example when dark
mode is toggled or the theme's colour is changed.

### Adding the chart to a theme

`theme.with(...)` returns the theme with the chart parts added; a part replaces the
theme's part of the same scope. Each built-in theme ships its list; add your own parts after it to change the
look:

```ts
import { novaChart } from '@awdlab/jig/themes/nova/chart';

provideJigControls({ theme: { preset: nova.with(novaChart) } });
provideJigControls({ theme: { preset: nova.with(novaChart, myChartStyles) } });
```

### Custom properties

Set them on `jig-chart` or any ancestor to change a single chart; set them in
your theme part to change them everywhere.

| Property                       | Meaning                                        |
| ------------------------------ | ---------------------------------------------- |
| `--jig-chart-text`             | Legend, title and tooltip heading.             |
| `--jig-chart-muted`            | Tick labels and tooltip body.                  |
| `--jig-chart-grid`             | Grid lines and radar spokes.                   |
| `--jig-chart-surface`          | Tooltip fill and the gap between pie slices.   |
| `--jig-chart-border`           | Tooltip border.                                |
| `--jig-chart-radius`           | Corner radius of bars, slices and the tooltip. |
| `--jig-chart-series-1` to `-8` | Colours of the datasets, in order.             |
| `--jig-chart-height`           | Height of the chart, `18rem` by default.       |

Datasets past the eighth reuse the palette from the start.

### The palette

The Nova and Material palettes use the theme's colour roles (primary, secondary,
accent, info, success, warning, error, surface), so a changed theme colour
changes the charts too. Shade is monochrome, so its palette mixes the status
colours with tints of the primary colour.

### Your own colours

Any colour a dataset sets itself replaces the palette for that dataset. Any CSS colour works,
so a dataset can also read one from the theme:

{{ demo: Demo_Chart_Colors }}

```ts
{
  label: 'Target',
  borderColor: getComputedStyle(document.documentElement).getPropertyValue('--jig-color-error-500'),
}
```

### Dark mode and motion

The chart redraws when the `dark` class, the theme's style sheet or the system
colour scheme changes. Animations are off under `prefers-reduced-motion`.

### Fonts and sizes

The chart uses the font family and the small text size of the surrounding theme.
Tick and legend sizes come from Chart.js's `options.font`.
