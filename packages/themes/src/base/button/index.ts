import { createThemePart, css } from '@awdlab/jig-themes/api';
import { buttonControlTemplate } from '@awdlab/jig-themes/templates/button';

export const buttonStyles = createThemePart({
  controlTemplate: buttonControlTemplate,
  dependencies: [],
  root: {
    css: ({ v, c }) => css`
      ${c('root')} {
        font-family: inherit;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      ${c('loading')} {
        position: relative;
        /* Hides the label but not from screen readers; the spinner still draws in currentColor. */
        -webkit-text-fill-color: transparent;
        > * {
          opacity: 0;
        }
        &::after {
          content: '';
          position: absolute;
          inset: 0;
          margin: auto;
          box-sizing: border-box;
          width: 1em;
          height: 1em;
          border: 2px solid currentColor;
          border-inline-end-color: transparent;
          border-radius: 50%;
          animation: ${c('loading', 'animation')} 1s linear infinite;
          /* The global reduced-motion rules do not reach pseudo-elements. */
          @media (prefers-reduced-motion: reduce) {
            animation-duration: 6s;
          }
        }
      }
      @keyframes ${c('loading', 'animation')} {
        to {
          transform: rotate(360deg);
        }
      }
      @media (forced-colors: active) {
        /* Forced colours would paint the hidden label again. */
        ${c('loading')} {
          forced-color-adjust: none;
          background: ButtonFace !important;
          border-color: currentColor !important;
          color: ButtonText !important;
          &:disabled {
            color: GrayText !important;
          }
        }
      }
      ${c('kind-icon')}${c('inline')} {
        height: 1lh;
        width: 1lh;
        /* WCAG 2.5.8 — a pointer target stays at least 24x24 CSS px even when the
           surrounding line box is smaller. */
        min-height: 24px;
        min-width: 24px;
        --padding: 0px;
        padding: 0;
        /* Inline-level so it can sit in a line of text. As a flex/grid item — every internal
           use, e.g. a field's clear button — this blockifies back to flex, so those slots are
           unaffected. */
        display: inline-flex;
        vertical-align: middle;
      }
      /* The link kind flows inline with running text; compounded with root so it beats the theme's button chrome. */
      ${c('root')}${c('kind-link')} {
        display: inline;
        font: inherit;
        text-align: inherit;
        padding: 0;
        border: none;
        background: none;
        width: auto;
        height: auto;
        /* A block-level icon would break the link's line box. */
        jig-icon {
          display: inline-flex;
          vertical-align: -0.15em;
        }
      }
    `,
  },
});
