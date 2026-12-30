import { createThemePart, css } from '@awdlab/jig-themes/api';
import { drawerControlTemplate } from '@awdlab/jig-themes/templates/drawer';

export const drawerStyles = createThemePart({
  controlTemplate: drawerControlTemplate,
  dependencies: [],
  root: {
    css: ({ v, c, d }) => css`
      ${c('root')} {
        color: inherit;
        flex-direction: column;
        position: fixed;
        display: none;
        /* The user agent frames popovers. */
        border: none;
        &:popover-open {
          display: flex;
        }
        &[data-auto-height] {
          max-height: 90dvh;
        }
      }
      ${c('header')} {
        width: 100%;
      }
      ${c('default-header')} {
        display: flex;
        align-items: center;
        justify-content: space-between;
        > button {
          flex-shrink: 0;
        }
      }
      ${c('default-header-text')} {
        overflow-wrap: anywhere;
      }
      ${c('footer')} {
        width: 100%;
      }
      body:has(${c('root')}:popover-open) {
        pointer-events: none;
        ${c('root')} {
          pointer-events: all;
        }
      }
    `,
  },
});
