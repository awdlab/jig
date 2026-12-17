`@awdlab/jig/chart` is a chart control for Angular, built on
[Chart.js](https://www.chartjs.org) and styled by jig. It draws any Chart.js
chart type in the colours and fonts of your theme, follows dark mode, and gives
screen readers the same data as a table.

{{ demo: Demo_Chart_Base }}

### Installation

The chart ships with `@awdlab/jig` as `@awdlab/jig/chart`; its styles come from
`@awdlab/jig/themes/<theme>/chart`. Chart.js is an optional peer dependency, so you choose its
version and apps without a chart never install it.

```bash
pnpm add chart.js
```

Chart.js is MIT licensed.

### Setup

The chart styles are not part of a theme's main import, so apps without a chart
don't load them. Add them to your theme with `with`; each built-in theme has its
own list, `novaChart`, `shadeChart` or `materialChart`:

```ts
import { provideJigControls } from '@awdlab/jig/api/ng';
import { nova } from '@awdlab/jig/themes/nova';
import { novaChart } from '@awdlab/jig/themes/nova/chart';

export const appConfig: ApplicationConfig = {
  providers: [provideJigControls({ theme: { preset: nova.with(novaChart) } })],
};
```

### Usage

```ts
import { JigChart } from '@awdlab/jig/chart';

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
