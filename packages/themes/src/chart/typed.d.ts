// Loads the ThemeTemplate augmentation for the chart, so typed `pt` covers it.
import './templates/index.js';

export * from './index.js';
export * from './chart/index.js';

declare module '@awdlab/jig-themes/templates' {
  interface ThemeTemplate {
    chart: Awaited<typeof import('./chart/index.js')>['chartControlTemplate'];
  }
}
