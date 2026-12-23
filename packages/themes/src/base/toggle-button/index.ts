import { createThemePart, css } from '@awdlab/jig-themes/api';
import { toggleButtonControlTemplate } from '@awdlab/jig-themes/templates/toggle-button';

export const toggleButtonStyles = createThemePart({
  controlTemplate: toggleButtonControlTemplate,
  dependencies: [],
  root: {
    css: ({ v, c, d }) => css`
      ${c('root')} {
      }
      ${c('button')} {
        display: grid;
        font-family: inherit;
        flex-wrap: nowrap;
        > * {
          grid-area: 1 / 1;
        }
        &::after {
          grid-area: 1 / 1;
          content: '${'\u200B'}'; /* zero-width space to prevent collapsing when button is empty */
        }
      }
      ${c('label')}, ${c('placeholder')}, ${c('placeholder-active')} {
        display: flex;
      }
      ${c('placeholder')}, ${c('placeholder-active')} {
        visibility: hidden;
      }
      ${c('label')} {
        position: relative;
      }
      /* Forced colours drop backgrounds and shadows, so states need system colours; !important beats the themes. */
      @media (forced-colors: active) {
        ${c('button')} {
          border: 1px solid ButtonText !important;
          outline-color: CanvasText !important;
          &:disabled {
            border-color: GrayText !important;
          }
        }
        ${c('active')} ${c('button')} {
          forced-color-adjust: none;
          background: Highlight !important;
          color: HighlightText !important;
          &::before {
            display: none;
          }
          &:disabled {
            background: GrayText !important;
            color: Canvas !important;
          }
        }
      }
    `,
  },
});
