import { createThemePart, css } from '@awdlab/jig-themes/api';
import { editorControlTemplate } from '@awdlab/jig-themes/templates/editor';

/** Structural editor styles shared by every theme. */
export const editorStyles = createThemePart({
  controlTemplate: editorControlTemplate,
  dependencies: [],
  root: {
    css: ({ c }) => css`
      ${c('root')} {
        display: flex;
        flex-direction: column;
        box-sizing: border-box;
        min-width: 0;
        min-height: 0;
      }
      ${c('content')} {
        flex: 1 1 auto;
        min-height: var(--jig-editor-min-height, 8rem);
        overflow: auto;
      }
      ${c('editable')} {
        outline: none;
        min-height: 100%;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
      }
      ${c('separator')} {
        flex: none;
        align-self: center;
      }
      ${c('footer')} {
        display: flex;
        flex: none;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.5rem;
      }
    `,
  },
});
export * from './theme-css.js';
