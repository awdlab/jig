import { createControlTemplate } from '@awdlab/jig-themes/api';

/** Series colours as theme variables, in dataset order; datasets past the last one cycle. */
export const CHART_SERIES_COUNT = 8;

export const chartControlTemplate = createControlTemplate({
  scope: 'chart',
  classNames: ['root', 'canvas', 'sr-only'],
});
