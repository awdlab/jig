import { css } from '@awdlab/jig-themes/api';

import type { chartControlTemplate } from '@awdlab/jig-chart-themes/templates/chart';

type ChartClass = (typeof chartControlTemplate)['classNames'][number];

/** The resolved theme values the chart reads; the control passes them to Chart.js. */
export type ChartThemeTokens = {
  text: string;
  /** Axis ticks and legends of secondary importance. */
  muted: string;
  grid: string;
  /** Tooltip fill. */
  surface: string;
  border: string;
  fontSm: string;
  /** Corner radius of bars and tooltips. */
  radius: string;
  /** Series colours in dataset order; eight entries. */
  palette: readonly string[];
};

/**
 * The chart's themed CSS. Chart.js draws on a canvas, so the theme exposes its values as custom
 * properties on the root (`--jig-chart-*`), which the control reads and passes to Chart.js.
 */
export function chartThemeCss(c: (name: ChartClass) => string, t: ChartThemeTokens): string {
  return css`
    ${c('root')} {
      --jig-chart-text: ${t.text};
      --jig-chart-muted: ${t.muted};
      --jig-chart-grid: ${t.grid};
      --jig-chart-surface: ${t.surface};
      --jig-chart-border: ${t.border};
      --jig-chart-radius: ${t.radius};
      ${t.palette.map((color, i) => `--jig-chart-series-${i + 1}: ${color};`).join('\n')}
      color: ${t.text};
      font-size: ${t.fontSm};
    }
  `;
}
