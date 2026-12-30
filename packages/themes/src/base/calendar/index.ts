import { createThemePart, css } from '@awdlab/jig-themes/api';
import { calendarControlTemplate } from '@awdlab/jig-themes/templates/calendar';

export const calendarStyles = createThemePart({
  controlTemplate: calendarControlTemplate,
  dependencies: [],
  root: {
    css: ({ v, c, d }) => css`
      ${c('root')} {
        width: fit-content;
        max-width: 100%;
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
      /* The negative margin keeps the icon at the field's edge and the button out of its height. */
      ${d('trigger')} {
        flex: none;
        font-size: inherit;
        margin: calc((1em - max(1lh, 24px)) / 2);
      }
      ${d('trigger-icon')} {
        cursor: pointer;
      }
      /* As wide as its content, but the zero minimum lets the calendar shrink with its container. */
      ${c('details')} {
        display: grid;
        grid-template-columns: minmax(0, max-content);
        place-items: center;
        place-content: center;
        /* Asks for 300px in all, which a min-width would not give up in a narrow container. */
        &::after {
          content: '';
          grid-area: 1 / 1;
          width: 300px;
          max-width: 100%;
        }
      }
      ${c('header')} {
        grid-area: 1 / 1;
        display: flex;
        align-items: center;
        justify-content: flex-start;
        flex-wrap: wrap;
        width: 100%;
      }
      ${c('navigation')} {
        display: flex;
      }
      ${c('days')} {
        display: grid;
        grid-template-columns: repeat(7, minmax(0, 2rem));
        justify-items: center;
        align-items: center;
      }
      ${c('week-day')} {
        /* Capped by the viewport, as the columns are, so the names do not run into each other. */
        font-size: min(1em, 5.5vw);
      }
      ${c('day')} {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        aspect-ratio: 1;
        padding: 0;
        font: inherit;
        /* Keeps the numbers of neighbouring days apart on narrow screens with a large font size. */
        font-size: min(1em, 8vw);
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
