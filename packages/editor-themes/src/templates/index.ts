export * from './editor/index.js';

declare module '@awdlab/jig-themes/templates' {
  interface ThemeTemplate {
    editor: Awaited<typeof import('./editor/index.js')>['editorControlTemplate'];
  }
}
