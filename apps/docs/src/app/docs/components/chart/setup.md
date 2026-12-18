The chart ships with `@awdlab/jig` as `@awdlab/jig/chart`. It wraps
[Chart.js](https://www.chartjs.org), and its styles are not part of a theme's main import.

### Peer dependencies

Chart.js is an optional peer dependency, so you choose its version and apps without a chart
never install it. The chart imports it lazily, the first time one renders.

```bash
pnpm add chart.js
```

Chart.js is MIT licensed.

### Theme parts

Apps without a chart don't load its styles. Add them to your theme with `with`; each built-in theme has its
own list, `novaChart`, `shadeChart` or `materialChart`:

```ts
import { provideJigControls } from '@awdlab/jig/api/ng';
import { nova } from '@awdlab/jig/themes/nova';
import { novaChart } from '@awdlab/jig/themes/nova/chart';

export const appConfig: ApplicationConfig = {
  providers: [provideJigControls({ theme: { preset: nova.with(novaChart) } })],
};
```

With several add-on controls, add them in one call:
`nova.with(novaPlanner, novaEditor, novaChart)`.

### Usage

Import `JigChart` from `@awdlab/jig/chart` and use it like any other control; the
[Examples](/components/chart) show it in use.
