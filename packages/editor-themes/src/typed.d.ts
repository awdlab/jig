// Loads the ThemeTemplate augmentation for the editor, so typed `pt` covers it.
import './templates/index.js';

export * from './index.js';
export * from './editor/index.js';

declare module '@awdlab/jig-themes/templates' {
  interface ThemeTemplate {
    editor: Awaited<typeof import('./editor/index.js')>['editorControlTemplate'];
  }
}
