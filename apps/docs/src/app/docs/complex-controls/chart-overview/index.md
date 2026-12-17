`@awdlab/jig-chart` is a chart control for Angular, built on
[Chart.js](https://www.chartjs.org) and styled by jig. It draws any Chart.js
chart type in the colours and fonts of your theme, follows dark mode, and gives
screen readers the same data as a table.

{{ demo: Demo_Chart_Base }}

### Installation

The chart is its own package, next to `@awdlab/jig`. Its styles come in a
separate, framework-free package, `@awdlab/jig-chart-themes`. Chart.js is a peer
dependency, so you choose its version and apps without a chart never bundle it.

```bash
pnpm add @awdlab/jig-chart @awdlab/jig-chart-themes chart.js
```

Chart.js is MIT licensed.

### Setup

Add the chart parts to your jig theme with `withChart`. It works with the
built-in Nova, Shade and Material themes:

```ts
import { provideJigControls } from '@awdlab/jig/api/ng';
import { withChart } from '@awdlab/jig-chart-themes';
import { nova } from '@awdlab/jig-themes/nova';

export const appConfig: ApplicationConfig = {
  providers: [provideJigControls({ theme: { preset: withChart(nova) } })],
};
```

### Usage

```ts
import { JigChart } from '@awdlab/jig-chart';

@Component({
  imports: [JigChart],
  template: `<jig-chart type="bar" label="Revenue by quarter" [data]="data" />`,
})
export class Revenue {
  data = {
    labels: ['Q1', 'Q2', 'Q3', 'Q4'],
    datasets: [{ label: '2026', data: [12, 19, 14, 17] }],
  };
}
```

The chart fills the width of its host and is `18rem` high. Change the height
with the `--jig-chart-height` custom property.

### Concepts

- **`type` and `data` are Chart.js's.** Everything Chart.js accepts works, see
  [Chart Types](/complex-controls/chart-types).
- **Colours come from the theme.** Datasets without colours get the theme's
  series palette, so a chart looks right in every theme and in dark mode. Colours
  you set yourself always win, see [Chart Theming](/complex-controls/chart-theming).
- **`options` are Chart.js options** merged over the themed defaults, so you only
  write what you want to change.
- **The chart reacts.** New `data`, `options` or `type` update the same chart
  without flicker; a changed theme or colour scheme redraws it.
- **Chart.js loads lazily** the first time a chart renders, and stays reachable
  through `instance`.
- **Accessible by default.** The canvas is an image named by `label`, and the
  data follows as a visually hidden table. Always set `label`.
