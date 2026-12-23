import { createThemePart, css } from '@awdlab/jig-themes/api';
import { menuControlTemplate } from '@awdlab/jig-themes/templates/menu';

export const menuStyles = createThemePart({
  controlTemplate: menuControlTemplate,
  dependencies: [],
  root: {
    css: ({ v, c, d }) => css`
      ${c('root')} {
        display: flex;
        flex-direction: column;
      }
      ${c('item')} {
        display: flex;
        align-items: center;
        gap: 0.5em;
      }
      ${c('item-icon')} {
        flex-shrink: 0;
      }
      ${c('icon-children')} {
        margin-inline-start: auto;
      }
      /* Forced colours drop backgrounds and shadows, so states need system colours; !important beats the themes. */
      @media (forced-colors: active) {
        ${c('item')}:focus, ${c('item-opened')} {
          forced-color-adjust: none;
          background: Highlight !important;
          color: HighlightText !important;
          ${c('icon-children')} {
            color: inherit !important;
          }
        }
      }
    `,
  },
});
