export * from './planner/index.js';
export * from './planner-header/index.js';

declare module '@awdlab/jig-themes/templates' {
  interface ThemeTemplate {
    planner: Awaited<typeof import('./planner/index.js')>['plannerControlTemplate'];
    plannerHeader: Awaited<
      typeof import('./planner-header/index.js')
    >['plannerHeaderControlTemplate'];
  }
}
