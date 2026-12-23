import { createThemePart, css } from '@awdlab/jig-themes/api';
import { switchControlTemplate } from '@awdlab/jig-themes/templates/switch';

export const switchStyles = createThemePart({
  controlTemplate: switchControlTemplate,
  dependencies: [],
  root: {
    css: ({ v, c, d }) => css`
      ${c('root')} {
        display: inline-flex;
        user-select: none;
        align-items: center;
        position: relative;
        vertical-align: middle;
        width: min-content;
        min-width: min-content;
        flex-shrink: 0;
      }
      ${c('input')} {
        position: absolute;
        opacity: 0;
        inset: 0;
        margin: 0;
      }
      ${c('track')} {
        display: flex;
        align-items: center;
      }
      /* Forced colours drop backgrounds and shadows, so states need system colours; !important beats the themes. */
      @media (forced-colors: active) {
        ${c('track')} {
          forced-color-adjust: none;
          background-color: Canvas !important;
          border: 1px solid ButtonText !important;
        }
        ${c('thumb')} {
          background-color: ButtonText !important;
          box-shadow: none !important;
        }
        ${c('track-checked')} {
          background-color: Highlight !important;
          border-color: Highlight !important;
          ${c('thumb')} {
            background-color: HighlightText !important;
          }
        }
        ${c('root')}:has(${c('input')}[disabled]) {
          ${c('track')} {
            border-color: GrayText !important;
          }
          ${c('thumb')} {
            background-color: GrayText !important;
          }
          ${c('track-checked')} {
            background-color: GrayText !important;
            ${c('thumb')} {
              background-color: Canvas !important;
            }
          }
        }
        ${c('root')}:has(${c('input')}:focus-visible) ${c('track')} {
          outline: 2px solid CanvasText !important;
          outline-offset: 2px !important;
        }
      }
    `,
  },
});
