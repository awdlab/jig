import { createThemePart, css } from '@awdlab/jig-themes/api';
import { recurrenceInputControlTemplate } from '@awdlab/jig-themes/templates/recurrence-input';

export const recurrenceInputStyles = createThemePart({
  controlTemplate: recurrenceInputControlTemplate,
  dependencies: [],
  root: {
    css: ({ c, d }) => css`
      ${c('root')} {
        display: block;
      }
      ${c('inline')} {
        width: fit-content;
      }
      ${c('row')} {
        display: grid;
        grid-template-columns: 8rem minmax(0, 1fr);
        align-items: center;
      }
      ${c('row')} > :not(${c('row-label')}) {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
      }
      ${c('row')} jig-input-field:has(${d('interval')}, ${d('count')}) {
        width: 4rem;
      }
      ${c('preview')} {
        display: flex;
        flex-wrap: wrap;
      }
      ${c('preview-item')} + ${c('preview-item')}::before {
        content: '·';
        margin-inline-end: 0.5em;
      }
    `,
  },
});
