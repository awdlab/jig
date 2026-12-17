`jig-chart` is a chart built on [Chart.js](https://www.chartjs.org). It takes its
colours and fonts from the jig theme, follows dark mode and theme changes, and
loads Chart.js on first use, so apps without a chart don't ship it.

### Basic Usage

Pass a Chart.js `type` and `data`. Datasets without colours get the theme's
series palette, so a chart looks right in every theme without any setup.

{{ demo: Demo_Chart_Base }}

### Pie and doughnut

For `pie`, `doughnut` and `polarArea`, every data point gets its own palette
colour. The height comes from `--jig-chart-height` (18rem by default).

{{ demo: Demo_Chart_Pie }}

### Chart.js options

`options` takes any [Chart.js options](https://www.chartjs.org/docs/latest/general/options.html),
merged over the themed defaults. A dataset can set its own `type` to mix charts,
and any colour you set yourself wins over the palette.

{{ demo: Demo_Chart_Options }}

### Events

`elementClicked` reports the dataset, index, label and value of the clicked data
point. `instance` is the Chart.js `Chart` once it has loaded.

{{ demo: Demo_Chart_Events }}

### Theming

Chart.js draws on a canvas, so CSS can't style it directly. The theme sets
`--jig-chart-text`, `--jig-chart-muted`, `--jig-chart-grid`, `--jig-chart-surface`,
`--jig-chart-border` and `--jig-chart-series-1` to `-8` on the chart. The
control reads them and redraws when they change, such as when dark mode is
toggled.
