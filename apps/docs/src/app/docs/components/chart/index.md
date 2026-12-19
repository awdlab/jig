`jig-chart` draws any [Chart.js](https://www.chartjs.org) chart in the colours and fonts of
your theme, follows dark mode and gives screen readers the same data as a table. `type`,
`data` and `options` are Chart.js's own, so everything Chart.js accepts works.

### Basic Usage

Pass a Chart.js `type` and `data`, and always a `label` that names the chart for screen
readers. Datasets without colours get the theme's series palette, so a chart looks right in
every theme without any setup. The chart fills the width of its host and is `18rem` high;
change the height with `--jig-chart-height`.

{{ demo: Demo_Chart_Base }}

### Setup

The chart wraps Chart.js, and its styles are not part of a theme's main import. Chart.js
(MIT licensed) is an optional peer dependency, so you choose its version and apps without a
chart never install it; the chart imports it lazily, the first time one renders.

```bash
pnpm add chart.js
```

Add the styles to your theme with `with`; each built-in theme has its own list,
`novaChart`, `shadeChart` or `materialChart`. With several add-on controls, add them in one
call: `nova.with(novaPlanner, novaEditor, novaChart)`.

```ts
import { provideJigControls } from '@awdlab/jig/api/ng';
import { nova } from '@awdlab/jig/themes/nova';
import { novaChart } from '@awdlab/jig/themes/nova/chart';

export const appConfig: ApplicationConfig = {
  providers: [provideJigControls({ theme: { preset: nova.with(novaChart) } })],
};
```

### Chart types

Set `type` to any Chart.js chart type. The control picks themed defaults for each: rounded
bars, smooth lines, point legends and soft grids.

{{ demo: Demo_Chart_Types }}

`bar`, `line`, `scatter` and `bubble` get themed `x` and `y` scales: a quiet horizontal grid,
no axis lines and muted tick labels. Line and radar datasets get a faint fill under the line;
set `fill` on a dataset to change it. Radar charts get a themed radial scale, configured
through `options.scales.r`.

### Pie and doughnut

For `pie`, `doughnut` and `polarArea`, every data point gets its own palette colour and a gap
in the surface colour between slices. Doughnuts have a `68%` cutout; change it with
`options = { cutout: '50%' }`.

{{ demo: Demo_Chart_Pie }}

### Options and mixed types

`options` takes any [Chart.js options](https://www.chartjs.org/docs/latest/general/options.html),
merged over the themed defaults, so you only write what you want to change: stacking, axis
titles and ranges are Chart.js's own. A dataset can set its own `type` to mix charts, and any
colour you set yourself wins over the palette. New `data`, `options` or `type` update the same
chart without flicker.

{{ demo: Demo_Chart_Options }}

### Events

`elementClicked` reports the dataset, index, label and value of the clicked data point.
`instance` is the Chart.js `Chart` once it has loaded, for anything the inputs don't cover,
such as `toBase64Image()` or `resize()`.

{{ demo: Demo_Chart_Events }}
