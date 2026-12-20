import { createThemePart, css } from '@awdlab/jig-themes/api';
import { progressControlTemplate } from '@awdlab/jig-themes/templates/progress';

export const progressStyles = createThemePart({
  controlTemplate: progressControlTemplate,
  dependencies: [],
  root: {
    css: ({ c }) => {
      return css`
        ${c('root')} {
          width: 100%;
        }
        ${c('track')} {
          position: relative;
          overflow: hidden;
          width: 100%;
        }
        ${c('fill')} {
          height: 100%;
          width: var(--progress);
        }
        /* Circular mode base styles */
        ${c('circular')} {
          width: auto;
          ${c('svg')} {
            display: block;
          }
        }
        ${c('indeterminate')} {
          ${c('fill')}, ${c('fill2')} {
            position: absolute;
          }
          ${c('track')} {
            position: relative;
          }
        }
      `;
    },
  },
});
