Set `type` to any Chart.js chart type. The control picks sensible, themed
defaults for each: rounded bars, smooth lines, point legends and soft grids.

{{ demo: Demo_Chart_Types }}

### Cartesian charts

`bar`, `line`, `scatter` and `bubble` get themed `x` and `y` scales: a quiet
horizontal grid, no axis lines and muted tick labels. Line and radar datasets get
a faint fill under the line, which you can switch on with `fill: true` or off
with `fill: false`.

Stacking, axis titles, ranges and the other scale settings are Chart.js's own:

```ts
options = {
  scales: { x: { stacked: true }, y: { stacked: true, beginAtZero: true } },
};
```

### Pie, doughnut and polar area

Every data point gets its own palette colour and a gap in the surface colour
between slices. Doughnuts have a `68%` cutout; change it with
`options = { cutout: '50%' }`.

### Radar

Radar charts get a themed radial scale. Use `options.scales.r` for its range and
labels.

### Mixing types

A dataset can set its own `type` to combine charts, for example bars and a line
on a second axis:

{{ demo: Demo_Chart_Options }}

### Clicks

`elementClicked` reports the dataset, index, label and value of the clicked
data point.

{{ demo: Demo_Chart_Events }}

`instance` is the Chart.js `Chart` once it has loaded, for anything the inputs
don't cover, such as `toBase64Image()` or `resize()`.
