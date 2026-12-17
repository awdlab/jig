import { css } from '@awdlab/jig-themes/api';
import { PLANNER_PALETTE_COLORS } from '@awdlab/jig-themes/planner/templates/planner';

import type { plannerControlTemplate } from '@awdlab/jig-themes/planner/templates/planner';

type PlannerClass = (typeof plannerControlTemplate)['classNames'][number];

/** The resolved theme values the shared planner styles are built from. */
export type PlannerThemeTokens = {
  background: string;
  text: string;
  /** Secondary text: weekday names, hour labels. */
  muted: string;
  mutedStrong: string;
  /** Grid lines. */
  line: string;
  /** Faint fill: other-month days, outside working hours. */
  subtle: string;
  hover: string;
  accent: string;
  accentStrong: string;
  accentText: string;
  accentContrast: string;
  danger: string;
  ring: string;
  radius: string;
  padSm: string;
  padMd: string;
  padLg: string;
  padXl: string;
  fontXs: string;
  fontSm: string;
  fontLg: string;
  weightMedium: string;
  weightSemibold: string;
  palette: Record<(typeof PLANNER_PALETTE_COLORS)[number], string>;
};

/** The planner's themed CSS from a theme's tokens; each theme appends its own refinements. */
export function plannerThemeCss(c: (name: PlannerClass) => string, t: PlannerThemeTokens): string {
  return css`
    ${c('root')} {
      --jig-planner-color: ${t.accent};
      --_line: ${t.line};
      --_line-soft: color-mix(in srgb, ${t.line} 55%, transparent);
      font-size: ${t.fontSm};
      color: ${t.text};
      background: ${t.background};
    }
    ${PLANNER_PALETTE_COLORS.map(
      color => `${c(`color-${color}`)} { --jig-planner-color: ${t.palette[color]}; }`
    ).join('\n')}

    ${c('time-head')}, ${c('corner')}, ${c('all-day-label')}, ${c('time-gutter')} {
      background: ${t.background};
    }
    ${c('time-head')} {
      border-bottom: 1px solid var(--_line);
    }
    ${c('corner')} {
      padding: ${t.padSm};
      font-size: ${t.fontXs};
      color: ${t.muted};
    }
    ${c('day-header')} {
      padding: ${t.padSm} 0;
      gap: 0.125rem;
      border-inline-start: 1px solid transparent;
      border-radius: ${t.radius};
      &:hover {
        background: ${t.subtle};
      }
      &:focus-visible {
        outline: 3px solid ${t.ring};
        outline-offset: -3px;
      }
    }
    ${c('day-header-weekday')} {
      font-size: ${t.fontXs};
      font-weight: ${t.weightSemibold};
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: ${t.muted};
    }
    ${c('day-header-date')} {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 2rem;
      height: 2rem;
      padding: 0 0.25rem;
      border-radius: 9999px;
      font-size: ${t.fontLg};
      font-weight: ${t.weightMedium};
    }
    ${c('day-header')}[data-today] {
      ${c('day-header-weekday')} {
        color: ${t.accentStrong};
      }
      ${c('day-header-date')} {
        background: ${t.accent};
        color: ${t.accentContrast};
      }
    }
    ${c('calendar-headers')} {
      margin-top: ${t.padSm};
      border-top: 1px solid var(--_line-soft);
    }
    ${c('calendar-header')} {
      padding: 0.125rem 0.25rem;
      font-size: ${t.fontXs};
      color: ${t.mutedStrong};
      & + & {
        border-inline-start: 1px solid var(--_line-soft);
      }
    }
    ${c('all-day-label')} {
      padding: 0.25rem ${t.padMd};
      font-size: ${t.fontXs};
      color: ${t.muted};
    }
    ${c('all-day-body')} {
      padding-top: 2px;
    }
    ${c('all-day-cell')} {
      border-inline-start: 1px solid var(--_line);
      &[data-calendar-start='false'] {
        border-inline-start-color: var(--_line-soft);
      }
      &:focus-visible {
        outline: 2px solid ${t.ring};
        outline-offset: -2px;
      }
    }
    ${c('time-gutter')} {
      border-inline-end: 1px solid var(--_line);
    }
    ${c('time-label')} {
      font-size: 0.6875rem;
      color: ${t.muted};
    }
    ${c('day-column')} {
      border-inline-start: 1px solid var(--_line);
      &[data-calendar-start='false'] {
        border-inline-start-color: var(--_line-soft);
      }
    }
    ${c('root')}:not([data-view='day']) ${c('day-column')}[data-today] {
      background: color-mix(in srgb, ${t.accent} 4%, transparent);
    }
    ${c('slot')} {
      &[data-hour-start] {
        border-top: 1px solid var(--_line);
      }
      &:not([data-hour-start]) {
        border-top: 1px dashed var(--_line-soft);
      }
      &:hover {
        background: ${t.subtle};
      }
      &:focus-visible {
        outline: 2px solid ${t.ring};
        outline-offset: -2px;
      }
    }
    ${c('now-line')} {
      background: ${t.danger};
    }
    ${c('selection')} {
      background: color-mix(in srgb, ${t.accent} 18%, transparent);
      border: 1px solid ${t.accent};
      border-radius: ${t.radius};
      color: ${t.accentText};
      font-size: ${t.fontXs};
      padding: 0.125rem 0.375rem;
    }
    ${c('decoration')} {
      background: repeating-linear-gradient(
        -45deg,
        ${t.subtle},
        ${t.subtle} 6px,
        ${t.hover} 6px,
        ${t.hover} 12px
      );
      color: ${t.muted};
      font-size: 0.6875rem;
      padding: 0.125rem 0.25rem;
      &[data-decoration='busy'] {
        background: color-mix(in srgb, var(--jig-planner-color) 12%, transparent);
      }
      &[data-decoration='working-hours'] {
        background: ${t.background};
      }
    }
    ${c('day-column')}:has(${c('decoration')}[data-decoration='working-hours']) {
      background: ${t.subtle};
    }

    ${c('month-head')} {
      border-bottom: 1px solid var(--_line);
    }
    ${c('month-weekday')} {
      padding: ${t.padSm};
      font-size: ${t.fontXs};
      font-weight: ${t.weightSemibold};
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: ${t.muted};
    }
    ${c('month-week')} {
      & + & {
        border-top: 1px solid var(--_line);
      }
    }
    ${c('month-day')} {
      & + & {
        border-inline-start: 1px solid var(--_line);
      }
      &[data-other-month] {
        background: ${t.subtle};
        color: ${t.muted};
      }
      &:focus-visible {
        outline: 2px solid ${t.ring};
        outline-offset: -2px;
      }
    }
    ${c('month-day-number')} {
      border-radius: 9999px;
      font-size: ${t.fontXs};
      font-weight: ${t.weightMedium};
      &:hover {
        background: ${t.hover};
      }
      &:focus-visible {
        outline: 3px solid ${t.ring};
        outline-offset: 0;
      }
    }
    ${c('month-day-number')}[data-other-month] {
      color: ${t.muted};
    }
    ${c('month-day-number')}[data-today] {
      background: ${t.accent};
      color: ${t.accentContrast};
    }
    ${c('month-more')} {
      border-radius: ${t.radius};
      font-size: ${t.fontXs};
      font-weight: ${t.weightMedium};
      color: ${t.mutedStrong};
      &:hover {
        background: ${t.hover};
      }
      &:focus-visible {
        outline: 2px solid ${t.ring};
      }
    }
    ${c('more-title')} {
      margin: 0 0 ${t.padSm};
      font-size: ${t.fontSm};
      font-weight: ${t.weightSemibold};
    }

    ${c('agenda')} {
      padding: 0 ${t.padLg};
    }
    ${c('agenda-day')} {
      column-gap: ${t.padXl};
      padding: ${t.padMd} 0;
      & + & {
        border-top: 1px solid var(--_line);
      }
    }
    ${c('agenda-date')} {
      padding: 0.125rem 0.375rem;
      border-radius: ${t.radius};
      &:hover {
        background: ${t.hover};
      }
      &:focus-visible {
        outline: 2px solid ${t.ring};
      }
    }
    ${c('agenda-day-number')} {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 1.75rem;
      height: 1.75rem;
      border-radius: 9999px;
      font-size: ${t.fontLg};
      font-weight: ${t.weightSemibold};
    }
    ${c('agenda-day')}[data-today] ${c('agenda-day-number')} {
      background: ${t.accent};
      color: ${t.accentContrast};
    }
    ${c('agenda-caption')} {
      font-size: ${t.fontXs};
      font-weight: ${t.weightMedium};
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: ${t.muted};
    }
    ${c('agenda-items')} {
      row-gap: 2px;
    }
    ${c('agenda-time')} {
      font-size: ${t.fontXs};
      color: ${t.mutedStrong};
    }
    ${c('agenda-empty')} {
      padding: ${t.padXl};
      color: ${t.muted};
    }
    ${c('item')}[data-placement='agenda'] {
      background: transparent;
      color: ${t.text};
      font-size: ${t.fontSm};
      &:hover {
        background: ${t.hover};
      }
      ${c('item-content')} {
        padding: 0.25rem 0.5rem;
      }
    }

    ${c('year')} {
      gap: ${t.padXl} ${t.padXl};
      padding: ${t.padLg};
    }
    ${c('year-month-title')} {
      padding: 0.125rem 0.375rem;
      margin-bottom: ${t.padSm};
      border-radius: ${t.radius};
      font-weight: ${t.weightSemibold};
      &:hover {
        background: ${t.hover};
      }
      &:focus-visible {
        outline: 3px solid ${t.ring};
      }
    }
    ${c('year-weekday')} {
      font-size: 0.6875rem;
      color: ${t.muted};
      padding-bottom: 0.25rem;
    }
    ${c('year-day')} {
      border-radius: 9999px;
      font-size: ${t.fontXs};
      &:hover {
        background: ${t.hover};
      }
      &:focus-visible {
        outline: 2px solid ${t.ring};
        outline-offset: -2px;
      }
      &[data-other-month] {
        visibility: hidden;
      }
      &[data-has-items] {
        font-weight: ${t.weightSemibold};
      }
      &[data-overflow] {
        box-shadow: inset 0 0 0 1px ${t.mutedStrong};
      }
      &[data-today] {
        background: ${t.accent};
        color: ${t.accentContrast};
        ${c('year-dot')} {
          background: currentColor;
        }
      }
    }

    ${c('item')} {
      --_tint: color-mix(in srgb, var(--jig-planner-color) 16%, ${t.background});
      background: var(--_tint);
      color: color-mix(in srgb, var(--jig-planner-color) 55%, ${t.text});
      border-radius: ${t.radius};
      font-size: ${t.fontXs};
      line-height: 1.3;
      transition:
        box-shadow 120ms ease,
        background-color 120ms ease;
      &:hover {
        background: color-mix(in srgb, var(--jig-planner-color) 24%, ${t.background});
      }
      &:focus-visible {
        outline: 2px solid ${t.ring};
        outline-offset: 1px;
        z-index: 3;
      }
    }
    ${c('item')}[data-placement='timed'] {
      border-inline-start: 3px solid var(--jig-planner-color);
      box-shadow: 0 0 0 1px ${t.background};
    }
    ${c('item')}[data-placement='point'] {
      background: ${t.background};
      color: ${t.text};
      border: 1px solid color-mix(in srgb, var(--jig-planner-color) 45%, ${t.line});
      border-radius: 9999px;
    }
    ${c('item')}[data-placement='all-day'] {
      border-inline-start: 3px solid var(--jig-planner-color);
      &[data-continues-before] {
        border-inline-start-width: 0;
      }
    }
    ${c('item')}[data-placement='chip'] {
      background: transparent;
      color: ${t.text};
      &:hover {
        background: ${t.hover};
      }
    }
    ${c('item')}[data-continues-before] {
      border-start-start-radius: 0;
      border-end-start-radius: 0;
    }
    ${c('item')}[data-continues-after] {
      border-start-end-radius: 0;
      border-end-end-radius: 0;
    }
    ${c('item')}[data-done] {
      ${c('item-title')} {
        text-decoration: line-through;
      }
    }
    ${c('item')}[data-ghost] {
      box-shadow:
        0 6px 16px -4px rgb(0 0 0 / 0.25),
        0 0 0 1px var(--jig-planner-color);
    }
    ${c('item')}[data-invalid] {
      outline: 2px dashed ${t.danger};
      outline-offset: 1px;
    }
    ${c('item-content')} {
      gap: 0 0.375rem;
      padding: 0.125rem 0.375rem;
    }
    ${c('item-title')} {
      font-weight: ${t.weightSemibold};
    }
    ${c('item-heading')} {
      gap: 0.3125rem;
    }
    ${c('item')}[data-compact] ${c('item-content')} {
      padding-top: 0;
      padding-bottom: 0;
    }
    ${c('item-time')}, ${c('item-location')} {
      opacity: 0.85;
    }
    ${c('item-check')} {
      width: 0.875rem;
      height: 0.875rem;
      border: 1.5px solid currentColor;
      border-radius: 9999px;
      &::after {
        content: '';
        width: 0.25rem;
        height: 0.4375rem;
        margin-top: -0.125rem;
        border: solid currentColor;
        border-width: 0 1.5px 1.5px 0;
        transform: rotate(45deg);
        opacity: 0;
      }
      &[aria-checked='true']::after {
        opacity: 1;
      }
    }
    ${c('item-resize')} {
      &::after {
        content: '';
        position: absolute;
        inset: 2px 35%;
        border-radius: 9999px;
        background: currentColor;
        opacity: 0;
        transition: opacity 120ms ease;
      }
    }
    ${c('item')}:hover > ${c('item-resize')}::after {
      opacity: 0.35;
    }
  `;
}
