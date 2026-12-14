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
      ${c('root')}:has(> ${c('input-field')}) {
        width: 100%;
      }
      ${c('panel')} {
        display: flex;
        flex-direction: column;
      }
      ${c('inline')} {
        width: fit-content;
      }
      ${c('input-field')} {
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
        min-height: 1lh;
        cursor: pointer;
        user-select: none;
      }
      /* A wrapping field draws the focus ring. */
      jig-input-field ${c('input-field')} {
        outline: none;
      }
      ${c('input-field')}[aria-disabled='true'] {
        cursor: default;
      }
      ${c('summary')} {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      ${d('trigger-icon')} {
        flex: none;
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
      ${c('row')} > ${c('patterns')} {
        display: grid;
        justify-content: start;
        align-items: center;
      }
      /* Subgrid rows line each radio up with its field row. */
      ${c('patterns')} > ${d('pattern')} {
        grid-row: span 2;
        display: grid;
        grid-template-rows: subgrid;
        gap: normal;
        align-items: center;
      }
      ${d('pattern')} ~ ${c('pattern-fields')} {
        grid-column: 2;
      }
      ${c('pattern-fields')} {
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
