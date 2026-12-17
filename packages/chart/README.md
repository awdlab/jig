<div align="center">

<img src="https://raw.githubusercontent.com/awdlab/jig/main/apps/docs/public/img/logo-mark.png" alt="" width="88" />

# @awdlab/jig-chart

**A themeable chart control for Angular, built on [Chart.js](https://www.chartjs.org) and
[@awdlab/jig](https://www.npmjs.com/package/@awdlab/jig).**

[![Main package](https://img.shields.io/badge/Main%20package-%40awdlab%2Fjig-e90464?style=for-the-badge)](https://www.npmjs.com/package/@awdlab/jig)
[![Chart docs](https://img.shields.io/badge/Chart%20docs-jig.awdlab.dev-8514f5?style=for-the-badge)](https://jig.awdlab.dev/complex-controls/chart)

</div>

`jig-chart` draws any Chart.js chart type with the colours and fonts of the jig theme. Datasets
without colours get the theme's series palette, the chart redraws when dark mode or the theme
changes, and the same data is available to screen readers as a hidden table. Chart.js loads on
first use, so apps without a chart don't ship it.

## Install

```bash
pnpm add @awdlab/jig @awdlab/jig-themes @awdlab/jig-chart @awdlab/jig-chart-themes chart.js
```

```ts
import { withChart } from '@awdlab/jig-chart-themes';
import { nova } from '@awdlab/jig-themes/nova';

provideJigControls({ theme: { preset: withChart(nova) } });
```

```html
<jig-chart type="bar" label="Revenue" [data]="data" />
```

Chart.js is MIT licensed.
