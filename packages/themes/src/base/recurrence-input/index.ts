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
        display: grid;
        grid-template-columns: max-content minmax(0, 1fr);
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
      ${d('popover', 'content')} {
        padding: 0;
        overflow: auto;
      }
      /* Sections share the panel's columns, so words and controls line up across sections. */
      ${c('section')} {
        grid-column: 1 / -1;
        display: grid;
        grid-template-columns: subgrid;
        align-items: center;
      }
      ${c('section-title')} {
        grid-column: 1 / -1;
      }
      ${c('controls')} {
        grid-column: 2;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
      }
      /* Each radio spans its own row, beside its fields in the control column. */
      ${c('section')} > ${d('pattern')} {
        grid-column: 1;
        grid-row: span 2;
        display: grid;
        grid-template-rows: subgrid;
        gap: normal;
        align-items: center;
      }
      ${c('end-options')} {
        grid-column: 2;
        grid-row: span 2;
        display: grid;
        grid-template-columns: max-content max-content;
        grid-template-rows: subgrid;
        row-gap: normal;
        align-items: center;
      }
      ${c('end-options')}[data-rows='3'] {
        grid-row: span 3;
      }
      ${c('end-options')} > ${d('end')} {
        grid-column: 1;
        grid-row: 1 / -1;
        display: grid;
        grid-template-rows: subgrid;
        gap: normal;
        align-items: center;
      }
      ${c('controls')} jig-input-field:has(${d('interval')}, ${d('count')}) {
        width: 4rem;
      }
      /* Longer dates wrap instead of widening the panel. */
      ${c('preview')} {
        contain: inline-size;
        contain-intrinsic-inline-size: 18rem;
        grid-column: 1 / -1;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
      }
      ${c('preview-item')} + ${c('preview-item')}::before {
        content: '·';
        margin-inline-end: 0.5em;
      }
    `,
  },
});
