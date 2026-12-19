import { createThemePart, css } from '@awdlab/jig-themes/api';
import { boardControlTemplate } from '@awdlab/jig-themes/templates/board';

export const boardStyles = createThemePart({
  controlTemplate: boardControlTemplate,
  dependencies: [],
  root: {
    css: ({ c }) => css`
      /* The host scrolls horizontally and each column body vertically, which the drag auto-scroll relies on. */
      ${c('board')} {
        --board-gap: 0.75rem;
        --board-column-width: 16rem;
        position: relative;
        display: flex;
        flex-direction: row;
        align-items: stretch;
        min-height: 0;
        max-width: 100%;
        overflow-x: auto;
        overflow-y: hidden;
        padding-inline-start: calc(var(--board-gap) / 2 + 1px);
      }
      ${c('column')} {
        display: flex;
        flex-direction: column;
        flex: 0 0 var(--board-column-width);
        min-width: 0;
        min-height: 0;
        margin-inline-end: var(--board-gap);
      }
      ${c('column-header')} {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      ${c('column-header')}[data-movable] {
        cursor: grab;
      }
      /* The move handle: a plain button, the pointer drag handle and the keyboard way to reorder columns. */
      ${c('column-handle')} {
        display: inline-flex;
        flex: none;
        align-items: center;
        justify-content: center;
        min-width: 1.5rem;
        min-height: 1.5rem;
        padding: 0;
        margin: 0;
        border: 0;
        background: transparent;
        color: inherit;
        font: inherit;
        cursor: grab;
      }
      ${c('column-body')} {
        flex: 1 1 auto;
        min-height: 3rem;
        overflow-y: auto;
      }
      ${c('show-more')} {
        flex: none;
      }
      ${c('card')} {
        display: block;
        margin-block-end: var(--board-gap);
        cursor: grab;
      }
      ${c('board')}[data-readonly] ${c('card')} {
        cursor: default;
      }
      ${c('card')}[data-dragging] {
        opacity: 0.4;
      }
      /* Zero-size markers so showing one never shifts the layout while dragging. */
      ${c('drop-indicator')} {
        position: relative;
        flex: none;
        pointer-events: none;
      }
      ${c('drop-indicator')}[data-kind='card'] {
        height: 0;
      }
      ${c('drop-indicator')}[data-kind='column'] {
        width: 0;
        align-self: stretch;
      }
      ${c('drop-indicator')}::after {
        content: '';
        position: absolute;
        background: currentColor;
      }
      ${c('drop-indicator')}[data-kind='card']::after {
        inset-inline: 0;
        top: calc(var(--board-gap) / -2 - 1px);
        height: 2px;
      }
      ${c('drop-indicator')}[data-kind='card']:first-child::after {
        top: 1px;
      }
      ${c('drop-indicator')}[data-kind='column']::after {
        inset-block: 0;
        inset-inline-start: calc(var(--board-gap) / -2 - 1px);
        width: 2px;
      }
      ${c('ghost')} {
        z-index: 1000;
        box-sizing: border-box;
      }
      ${c('sr-only')} {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }
    `,
  },
});
