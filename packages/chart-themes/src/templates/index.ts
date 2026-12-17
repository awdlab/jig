export * from './chart/index.js';

declare module '@awdlab/jig-themes/templates' {
  interface ThemeTemplate {
    chart: Awaited<typeof import('./chart/index.js')>['chartControlTemplate'];
  }
}
