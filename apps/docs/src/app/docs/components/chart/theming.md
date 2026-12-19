Chart.js draws on a canvas, so CSS can't style it directly. The chart theme
instead exposes its values as custom properties on `jig-chart`; the control reads
them, hands them to Chart.js and redraws when the theme changes, for example when
dark mode is toggled or the theme's colour is changed.

### Your own parts

Add parts after the theme's list to change the look; a part replaces the theme's part of the
same scope. The [Setup](/components/chart#setup) section adds the built-in parts.

```ts
provideJigControls({ theme: { preset: nova.with(novaChart, myChartStyles) } });
```

### Custom properties

Set them on `jig-chart` itself to change a single chart, since the theme sets them
there and overrides values inherited from an ancestor; set them in your theme part
to change them everywhere. The chart reads them on first render and again when
the theme changes (see Dark mode and motion below), so a value changed later on
a single chart shows after the next theme change.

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

The chart re-reads its custom properties and redraws when the `class`, `style` or
`data-theme` attribute of `<html>` changes, a style sheet in `<head>` changes, or
the system colour scheme changes. Animations are off under `prefers-reduced-motion`
and when `disableAnimations` is set in `provideJigControls`.

### Fonts and sizes

The chart uses the font family and the small text size of the surrounding theme.
Tick and legend sizes come from Chart.js's `options.font`.
