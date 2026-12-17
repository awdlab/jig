<div align="center">

<img src="https://raw.githubusercontent.com/awdlab/jig/main/apps/docs/public/img/logo-mark.png" alt="" width="88" />

# @awdlab/jig-chart-themes

**Theme parts for [@awdlab/jig-chart](https://www.npmjs.com/package/@awdlab/jig-chart).**

[![Chart docs](https://img.shields.io/badge/Chart%20docs-jig.awdlab.dev-8514f5?style=for-the-badge)](https://jig.awdlab.dev/complex-controls/chart)

</div>

Framework-free styles for the chart, for the Nova, Shade, Material and base themes of
[@awdlab/jig-themes](https://www.npmjs.com/package/@awdlab/jig-themes). The parts expose the
theme's colours and series palette as `--jig-chart-*` custom properties, which the chart passes to
Chart.js. Importing the package also registers the chart's scope on `ThemeTemplate`.

```bash
pnpm add @awdlab/jig-themes @awdlab/jig-chart-themes
```

```ts
import { withChart } from '@awdlab/jig-chart-themes';
import { nova } from '@awdlab/jig-themes/nova';

provideJigControls({ theme: { preset: withChart(nova) } });
```

For a custom theme, pass the parts it should use: `withChart(myTheme, chartNovaParts)`.
