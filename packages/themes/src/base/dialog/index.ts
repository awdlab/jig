import { createThemePart, css } from '@awdlab/jig-themes/api';
import { dialogControlTemplate } from '@awdlab/jig-themes/templates/dialog';

export const dialogStyles = createThemePart({
  controlTemplate: dialogControlTemplate,
  dependencies: [],
  root: {
    css: ({ v, c, d }) => css`
      ${c('root')} {
        display: contents;
      }
      ${c('wrapper')} {
        color: inherit;
        margin: auto;
        flex-direction: column;
        position: fixed;
        /* The user agent frames dialogs and popovers. */
        border: none;
        &[open],
        &:popover-open {
          display: flex;
        }
      }
      ${c('header')} {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      ${c('default-header')} {
        overflow-wrap: anywhere;
      }
      ${c('close-button')} {
        flex-shrink: 0;
      }
      ${c('content')} {
        /* Contains absolutely positioned content, which would otherwise scroll the dialog itself. */
        position: relative;
        overflow: auto;
        /* Ensure overflowing outlines are visible in the content */
        margin: -4px;
        padding: 4px;
      }
      ${c('footer')} {
        margin-top: auto;
      }
      ${c('default-footer')} {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: flex-end;
      }
      ${c('wrapper')}${d('movable', 'moved')} {
        margin: unset;
      }
      ${c('wrapper')}[data-fullscreen] {
        box-sizing: border-box;
        inset: 0;
        width: 100%;
        height: 100dvh;
        max-width: none;
        max-height: none;
        margin: 0;
        padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom)
          env(safe-area-inset-left);
        ${c('content')} {
          flex: 1;
          min-height: 0;
        }
      }
    `,
  },
});
