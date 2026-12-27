import { createThemePart, css } from '@awdlab/jig-themes/api';
import { calendarStyles as baseCalendarStyles } from '@awdlab/jig-themes/base/calendar';
import {
  colorsTemplate,
  controlRing,
  fontTemplate,
  sizesTemplate,
} from '@awdlab/jig-themes/nova/base';
import { calendarControlTemplate } from '@awdlab/jig-themes/templates/calendar';

export const calendarStyles = createThemePart({
  controlTemplate: calendarControlTemplate,
  base: baseCalendarStyles,
  dependencies: [colorsTemplate, sizesTemplate, fontTemplate],
  root: {
    css: ({ v, c, d }) => css`
      ${c('root')} {
        --icon-size: 14px;
        background: ${v('color.background')};
      }
      ${c('inline')} {
        padding: ${v('size.padding.md')};
        border: 1px solid ${v('color.border')};
        border-radius: ${v('size.rounded.lg')};
      }
      ${c('input-field')} {
        gap: ${v('size.padding.md')};
      }
      ${c('details')} {
        gap: ${v('size.padding.md')};
      }
      ${c('header')} {
        gap: ${v('size.padding.sm')};
        padding: ${v('size.padding.md')};
        padding-top: 0;
        border-bottom: 1px solid ${v('color.border')};
        justify-content: space-between;
      }
      ${c('navigation')} {
        align-items: center;
        gap: ${v('size.padding.sm')};
      }
      ${c('days')} {
        gap: min(${v('size.padding.md')}, 2.2vw);
        padding-bottom: ${v('size.padding.md')};
      }
      ${c('week-day')} {
        font-weight: ${v('font.weight.semibold')};
      }
      ${c('day')} {
        cursor: pointer;
        background: transparent;
        border-width: 0;
        border-radius: ${v('size.rounded.md')};
        &:hover {
          background: ${v('color.surface.100')};
        }
        /* The day grid moves focus programmatically, so the ring is on :focus. */
        &:focus {
          outline: ${controlRing(v)};
          outline-offset: 0;
        }
        &:active {
          background: ${v('color.surface.300')};
        }
      }
      ${c('day-today')} {
        font-weight: ${v('font.weight.bold')};
        color: ${v('color.primary.600')};
        box-shadow: inset 0 0 0 1px ${v('color.primary.500')};
      }
      ${c('day-other-month')} {
        color: ${v('color.surface.600')};
      }
      ${c('day-selected')} {
        background: ${v('color.primary.500')};
        color: ${v('color.primary.500-contrast')};
        box-shadow: none;
        &${c('day-other-month')} {
          background: ${v('color.primary.300')};
          color: ${v('color.primary.300-contrast')};
        }
        &:not(${c('day-other-month')}):hover,
        &:not(${c('day-other-month')}):focus,
        &:not(${c('day-other-month')}):active {
          background: ${v('color.primary.600')};
          color: ${v('color.primary.600-contrast')};
        }
      }
      ${c('day-disabled')} {
        cursor: not-allowed;
        text-decoration: line-through;
        &:not(${c('day-selected')}) {
          color: ${v('color.surface.400')};
        }
        &:hover,
        &:active {
          background: transparent;
        }
      }
      ${d('current-month-field')} {
        /* Below this width the year moves to a second row. */
        flex: 1 1 5.5rem;
        min-width: 5.5rem;
      }
      ${d('current-month')} {
        min-width: 0;
      }
      ${d('current-year-field')} {
        flex: 0 0 auto;
      }
      ${d('current-year-field')} ${d('current-year', 'input', 'root')} {
        width: 3.5rem;
        min-width: 0;
      }
      ${c('time')} {
        border-top: 1px solid ${v('color.border')};
        width: 100%;
        padding-top: ${v('size.padding.md')};
        display: flex;
        justify-content: center;
        > * {
          width: 120px;
          display: block;
        }
      }
    `,
  },
});
