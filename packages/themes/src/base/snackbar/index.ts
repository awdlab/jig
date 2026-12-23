import { createThemePart, css } from '@awdlab/jig-themes/api';
import { snackbarControlTemplate } from '@awdlab/jig-themes/templates/snackbar';

export const snackbarStyles = createThemePart({
  controlTemplate: snackbarControlTemplate,
  dependencies: [],
  root: {
    css: ({ c }) => css`
      ${c('host')} {
        display: none;
        /* Newest snackbar (first in DOM) sits at the bottom; leaving items reflow their
           following siblings toward the bottom anchor. */
        flex-direction: column-reverse;
        align-items: center;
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
        display: flex;
        align-items: center;
        justify-content: space-between;
        position: relative;
        &:focus {
          outline: none;
        }
        &:focus-visible {
          outline: 2px solid currentColor;
          outline-offset: 2px;
        }
      }
      ${c('body')} {
        display: flex;
        flex-direction: column;
      }
      /* With action buttons, the text keeps a readable width and the actions drop below it otherwise. */
      ${c('root')}:has(jig-action-button) {
        flex-wrap: wrap;
        & > ${c('body')} {
          flex: 1 1 8rem;
          min-width: 8rem;
        }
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
      ${c('default-header')} {
        display: flex;
        align-items: center;
      }
      ${c('actions')} {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        align-items: center;
        margin-inline-start: auto;
        white-space: nowrap;
      }
      ${c('progress-bar')} {
        position: absolute;
        bottom: 0;
        inset-inline-start: 0;
        width: 100%;
        transform-origin: left center;
        animation-name: ${c('progress-bar', 'animation')};
        animation-timing-function: linear;
        animation-fill-mode: forwards;
      }
      /* transform-origin has no logical keyword; the bar must drain from the inline-start edge. */
      ${c('progress-bar')}:dir(rtl) {
        transform-origin: right center;
      }
      @keyframes ${c('progress-bar', 'animation')} {
        from {
          transform: scaleX(1);
        }
        to {
          transform: scaleX(0);
        }
      }
    `,
  },
});
