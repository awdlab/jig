import { createThemePart, css } from '@awdlab/jig-themes/api';
import { plannerHeaderControlTemplate } from '@awdlab/jig-planner-themes/templates/planner-header';

export const plannerHeaderStyles = createThemePart({
  controlTemplate: plannerHeaderControlTemplate,
  dependencies: [],
  root: {
    css: ({ c, d }) => css`
      ${c('root')} {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
        min-width: 0;
      }
      ${c('navigation')} {
        display: flex;
        align-items: center;
        gap: 0.25rem;
      }
      ${c('title')} {
        flex: 1 1 auto;
        min-width: 0;
        margin: 0;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        font: inherit;
      }
      ${c('views')} {
        display: flex;
        align-items: center;
      }
      /* The arrows point back and forward in reading direction. */
      ${d('previous')}:dir(rtl) jig-icon,
      ${d('next')}:dir(rtl) jig-icon {
        transform: scaleX(-1);
      }
    `,
  },
});
