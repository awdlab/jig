import { createThemePart, css } from '@awdlab/jig-themes/api';
import { toastControlTemplate } from '@awdlab/jig-themes/templates/toast';

export const toastStyles = createThemePart({
  controlTemplate: toastControlTemplate,
  dependencies: [],
  root: {
    css: ({ c }) => css`
      ${c('host')} {
        display: none;
        flex-direction: column;
        margin: unset;
        /* The user agent frames popovers. */
        border: none;
        padding: 0;
        inset: unset;
        position: fixed;
        &:popover-open {
          display: flex;
        }
      }
      ${c('root')} {
        &:focus {
          outline: none;
        }
        &:focus-visible {
          outline: 2px solid currentColor;
          outline-offset: 2px;
        }
      }
      ${c('default-header')} {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
    `,
  },
});
