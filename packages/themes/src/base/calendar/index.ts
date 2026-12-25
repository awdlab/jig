import { createThemePart, css } from '@awdlab/jig-themes/api';
import { calendarControlTemplate } from '@awdlab/jig-themes/templates/calendar';

export const calendarStyles = createThemePart({
  controlTemplate: calendarControlTemplate,
  dependencies: [],
  root: {
    css: ({ v, c, d }) => css`
      ${c('root')} {
        width: fit-content;
      }
      ${c('input-field')} {
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
        outline: none;
      }
      ${d('input')} {
        cursor: text;
      }
      ${c('trigger')} {
        display: flex;
        flex-shrink: 0;
        margin: 0;
        border: none;
        background: none;
        padding: 0;
        color: inherit;
        font: inherit;

        &:disabled ${d('trigger-icon')} {
          cursor: inherit;
        }
      }
      ${d('trigger-icon')} {
        cursor: pointer;
      }
      ${c('details')} {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
      }
      ${c('header')} {
        display: flex;
        align-items: center;
        justify-content: flex-start;
        width: 100%;
      }
      ${c('navigation')} {
        display: flex;
      }
      ${c('days')} {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        justify-items: center;
        align-items: center;
      }
      ${c('week-day')} {
        font-size: inherit;
      }
      ${c('day')} {
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: inherit;
      }
      ${d('current-year', 'input', 'root')} {
        &::-webkit-outer-spin-button,
        &::-webkit-inner-spin-button {
          display: none; // Chromium and WebKit
        }
        appearance: textfield; // Firefox
      }
      /* Forced colours drop backgrounds and shadows, so states need system colours; !important beats the themes. */
      @media (forced-colors: active) {
        ${c('day')} {
          outline-color: CanvasText !important;
        }
        ${c('day-today')} {
          border: 1px solid ButtonText !important;
        }
        ${c('day-disabled')} {
          color: GrayText !important;
        }
        ${c('day-selected')} {
          forced-color-adjust: none;
          background: Highlight !important;
          color: HighlightText !important;
        }
      }
    `,
  },
});
