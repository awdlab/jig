import { createThemePart, css } from '@awdlab/jig-themes/api';
import { chartControlTemplate } from '@awdlab/jig-themes/templates/chart';

/** Structural chart styles shared by every theme. */
export const chartStyles = createThemePart({
  controlTemplate: chartControlTemplate,
  dependencies: [],
  root: {
    css: ({ c }) => css`
      ${c('root')} {
        display: block;
        position: relative;
        box-sizing: border-box;
        min-width: 0;
        height: var(--jig-chart-height, 18rem);
      }
      ${c('canvas')} {
        display: block;
      }
      ${c('sr-only')} {
        position: absolute;
        width: 1px;
        height: 1px;
        margin: -1px;
        padding: 0;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
        border: 0;
      }
    `,
  },
});
export * from './theme-css.js';
