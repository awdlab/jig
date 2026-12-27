import { createThemePart, css } from '@awdlab/jig-themes/api';
import { maskInputControlTemplate } from '@awdlab/jig-themes/templates/mask-input';

export const maskInputStyles = createThemePart({
  controlTemplate: maskInputControlTemplate,
  dependencies: [],
  root: {
    css: ({ c }) => css`
      ${c('root')} {
        display: inline-flex;
        align-items: center;
        position: relative;
      }
      ${c('section')} {
        display: inline-block;
        white-space: pre;
      }
      ${c('section-placeholder')} {
        display: inline-block;
        white-space: pre;
      }
      ${c('section-active')} {
        border-radius: 2px;
      }
      ${c('separator')} {
        display: inline-block;
        white-space: pre;
        /* Keep separators above the active section's highlight halo so the
         * highlight renders behind them rather than covering them. */
        position: relative;
        z-index: 1;
      }
      ${c('proxy')} {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
        opacity: 0;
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
      /* Forced colours drop backgrounds and shadows, so states need system colours; !important beats the themes. */
      @media (forced-colors: active) {
        ${c('section-active')} {
          forced-color-adjust: none;
          background-color: Highlight !important;
          color: HighlightText !important;
          box-shadow: 0 0 0 2px Highlight !important;
        }
      }
    `,
  },
});
