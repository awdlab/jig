import { createThemePart, css } from '@awdlab/jig-themes/api';
import { plannerControlTemplate } from '@awdlab/jig-themes/templates/planner';

/**
 * Structural planner styles shared by every theme: grid geometry, positioning and scrolling.
 * The geometry variables (`--jig-planner-*`) are the tuning knobs themes override.
 */
export const plannerStyles = createThemePart({
  controlTemplate: plannerControlTemplate,
  dependencies: [],
  root: {
    css: ({ c, d }) => css`
      ${c('root')} {
        --jig-planner-gutter: 4rem;
        --jig-planner-slot-height: 1.5rem;
        --jig-planner-column-min: 7rem;
        --jig-planner-calendar-column-min: 5.5rem;
        --jig-planner-lane-height: 1.375rem;
        --jig-planner-month-day-header: 1.75rem;
        --jig-planner-week-number-width: 2rem;
        --jig-planner-point-height: 1.375rem;
        --jig-planner-swipe-duration: 250ms;
        --jig-planner-swipe-easing: cubic-bezier(0.25, 0.75, 0.4, 1);
        --jig-planner-color: currentColor;
        display: flex;
        flex-direction: column;
        position: relative;
        box-sizing: border-box;
        min-height: 0;
        min-width: 0;
        height: 100%;
        overflow: hidden;
        & *,
        & *::before,
        & *::after {
          box-sizing: border-box;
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

      /* Time grid: one scroll container, sticky head and gutter. */
      ${c('time-grid')} {
        --_cols: var(--_planner-columns, 7);
        --_template: max-content
          repeat(
            var(--_cols),
            minmax(var(--_planner-column-min, var(--jig-planner-column-min)), 1fr)
          );
        flex: 1 1 auto;
        min-height: 0;
        overflow: auto;
        position: relative;
        overscroll-behavior: contain;
        display: flex;
        flex-direction: column;
        /* a sideways swipe would page the browser's history */
        &:not([data-scrolls-sideways]) {
          touch-action: pan-y pinch-zoom;
        }
      }
      ${c('time-head')} {
        flex: none;
        position: sticky;
        top: 0;
        z-index: 4;
        display: grid;
        grid-template-columns: var(--_template);
        min-width: min-content;
      }
      ${c('corner')} {
        position: sticky;
        inset-inline-start: 0;
        z-index: 2;
        grid-column: 1;
        grid-row: 1 / span 2;
        display: flex;
        align-items: flex-end;
        justify-content: flex-end;
        overflow: hidden;
      }
      ${c('day-header')} {
        grid-row: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        min-width: 0;
        padding: 0;
        margin: 0;
        border: 0;
        background: transparent;
        font: inherit;
        color: inherit;
        text-align: center;
      }
      ${c('day-header')}[role='button'],
      button${c('day-header')} {
        cursor: pointer;
      }
      ${c('day-header-weekday')}, ${c('day-header-date')} {
        display: block;
        white-space: nowrap;
      }
      ${c('calendar-headers')} {
        display: grid;
        grid-auto-flow: column;
        grid-auto-columns: minmax(0, 1fr);
        width: 100%;
      }
      ${c('calendar-header')} {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.25rem;
        min-width: 0;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }
      ${c('calendar-swatch')} {
        flex: none;
        width: 0.5rem;
        height: 0.5rem;
        border-radius: 9999px;
        background: var(--jig-planner-color);
      }
      ${c('all-day-label')} {
        position: sticky;
        inset-inline-start: 0;
        z-index: 2;
        grid-column: 1;
        grid-row: 2;
        display: flex;
        align-items: flex-start;
        justify-content: flex-end;
        /* the sizer sets the gutter's width, in the head as in the body */
        width: 0;
        min-width: 100%;
      }
      ${c('all-day-body')} {
        grid-column: 2 / -1;
        grid-row: 2;
        display: grid;
        grid-template-columns: repeat(var(--_cols), minmax(0, 1fr));
        grid-template-rows: repeat(var(--_planner-lanes, 1), var(--jig-planner-lane-height)) 0.5rem;
        position: relative;
        min-height: calc(var(--jig-planner-lane-height) + 0.5rem);
      }
      ${c('all-day-cell')} {
        grid-row: 1 / -1;
        min-width: 0;
      }
      ${c('all-day-body')} > ${c('item')} {
        position: relative;
        z-index: 1;
        margin: 1px 2px;
        min-width: 0;
      }
      ${c('all-day-body')} > ${c('selection')} {
        grid-row: 1 / -1;
        z-index: 0;
      }
      ${c('time-body')} {
        flex: 1 0 auto;
        display: grid;
        grid-template-columns: var(--_template);
        position: relative;
        min-width: min-content;
      }
      ${c('time-gutter')} {
        position: sticky;
        inset-inline-start: 0;
        z-index: 3;
        grid-column: 1;
        grid-row: 1;
      }
      ${c('time-label')} {
        position: absolute;
        inset-inline-end: 0.5rem;
        transform: translateY(-50%);
        white-space: nowrap;
        line-height: 1;
      }
      /* The gutter is as wide as its longest label; the head and the body each hold a copy. */
      ${c('gutter-sizer')} {
        grid-column: 1;
        grid-row: 1;
        display: grid;
        height: 0;
        min-width: var(--jig-planner-gutter);
        overflow: hidden;
        visibility: hidden;
        & > * {
          position: static;
          transform: none;
          min-width: 0;
        }
        & > ${c('all-day-label')} {
          width: min-content;
        }
        & > ${c('time-label')} {
          padding-inline: 0.25rem 0.5rem;
        }
      }
      ${c('day-column')} {
        grid-row: 1;
        position: relative;
        display: flex;
        flex-direction: column;
        min-width: 0;
      }
      ${c('slot')} {
        flex: 1 0
          calc(var(--jig-planner-slot-height) * max(1, var(--_planner-slot-minutes, 30) / 30));
        outline-offset: -2px;
      }
      ${c('now-line')} {
        position: absolute;
        inset-inline-start: 0;
        inset-inline-end: 0;
        height: 2px;
        margin-top: -1px;
        z-index: 3;
        pointer-events: none;
        &::before {
          content: '';
          position: absolute;
          inset-inline-start: -0.3125rem;
          top: -0.25rem;
          width: 0.625rem;
          height: 0.625rem;
          border-radius: 9999px;
          background: inherit;
        }
      }
      ${c('decoration')} {
        position: absolute;
        inset-inline-start: 0;
        inset-inline-end: 0;
        z-index: 0;
        pointer-events: none;
        overflow: hidden;
      }
      ${c('day-column')} > ${c('selection')} {
        position: absolute;
        inset-inline-start: 2px;
        inset-inline-end: 2px;
        z-index: 2;
        pointer-events: none;
      }

      /* Pages, with swipe on */
      ${d('swipe-view')} {
        --jig-swipe-view-duration: var(--jig-planner-swipe-duration);
        --jig-swipe-view-easing: var(--jig-planner-swipe-easing);
        flex: 1 1 auto;
        min-height: 0;
      }
      ${d('swipe-view', 'page')} {
        display: flex;
        flex-direction: column;
        /* touch-action stops at scroll containers, so these views need their own */
        ${c('month')}, ${c('agenda')}, ${c('year')} {
          touch-action: pan-y pinch-zoom;
        }
      }

      /* Month view */
      ${c('month')} {
        flex: 1 1 auto;
        min-height: 0;
        display: flex;
        flex-direction: column;
        overflow: auto;
        container-type: inline-size;
      }
      @container (max-width: 40rem) {
        ${c('item')}[data-placement='chip'] ${c('item-time')} {
          display: none;
        }
      }
      ${c('month-head')} {
        display: grid;
        grid-template-columns: repeat(var(--_planner-columns, 7), minmax(0, 1fr));
        flex: none;
      }
      ${c('month-weekday')} {
        text-align: center;
        min-width: 0;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }
      ${c('month-week')} {
        flex: 1 1 0;
        min-height: 6rem;
        display: grid;
        grid-template-columns: repeat(var(--_planner-columns, 7), minmax(0, 1fr));
        grid-template-rows:
          var(--jig-planner-month-day-header)
          repeat(var(--_planner-lanes, 0), var(--jig-planner-lane-height))
          minmax(var(--jig-planner-lane-height), 1fr);
        position: relative;
        overflow: hidden;
      }
      /* week numbers (opt-in): a gutter before the first day of each row and of the weekday header */
      ${c('month')}[data-week-numbers] ${c('month-head')},
      ${c('month')}[data-week-numbers] ${c('month-week')} {
        padding-inline-start: var(--jig-planner-week-number-width);
      }
      ${c('month-week-number')} {
        position: absolute;
        inset-inline-start: 0;
        top: 0;
        width: var(--jig-planner-week-number-width);
        height: var(--jig-planner-month-day-header);
        display: flex;
        align-items: center;
        justify-content: center;
        font-variant-numeric: tabular-nums;
      }
      ${c('month-day')} {
        grid-row: 1 / -1;
        min-width: 0;
        outline-offset: -2px;
      }
      ${c('month-day-number')} {
        grid-row: 1;
        justify-self: center;
        align-self: center;
        position: relative;
        z-index: 1;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        height: var(--jig-planner-month-day-header);
        min-width: var(--jig-planner-month-day-header);
        padding: 0 0.25rem;
        margin: 0;
        border: 0;
        background: transparent;
        font: inherit;
        color: inherit;
        cursor: pointer;
      }
      ${c('month-week')} > ${c('item')} {
        position: relative;
        z-index: 1;
        align-self: start;
        margin: 1px 2px;
        min-width: 0;
      }
      ${c('month-week')} > ${c('selection')} {
        grid-row: 1 / -1;
        z-index: 0;
        pointer-events: none;
      }
      ${c('month-more')} {
        position: relative;
        z-index: 1;
        align-self: start;
        justify-self: stretch;
        min-height: 1.5rem;
        margin: 0 2px;
        padding: 0 0.375rem;
        border: 0;
        background: transparent;
        font: inherit;
        text-align: start;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        cursor: pointer;
      }
      /* It only takes the focus while it opens, on the way to its items. */
      ${c('more')} {
        outline: none;
      }
      ${c('more-list')} {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 12rem;
        max-height: 20rem;
        max-width: min(20rem, 100vw - 2rem);
        overflow: auto;
        & > ${c('item')} {
          flex: none;
          min-height: 1.5rem;
          position: relative;
          @media (pointer: coarse) {
            min-height: 2.5rem;
          }
        }
      }

      /* Agenda view */
      ${c('agenda')} {
        flex: 1 1 auto;
        min-height: 0;
        overflow: auto;
        display: grid;
        grid-template-columns: max-content max-content minmax(0, 1fr);
        align-content: start;
        container-type: inline-size;
      }
      ${c('agenda-day')} {
        grid-column: 1 / -1;
        display: grid;
        grid-template-columns: subgrid;
        align-items: start;
      }
      ${c('agenda-date')} {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0;
        margin: 0;
        border: 0;
        background: transparent;
        font: inherit;
        color: inherit;
        text-align: start;
        cursor: pointer;
      }
      ${c('agenda-items')},
      ${c('agenda-row')} {
        display: grid;
        grid-template-columns: subgrid;
        align-items: center;
        min-width: 0;
      }
      ${c('agenda-items')} {
        grid-column: 2 / -1;
      }
      ${c('agenda-row')} {
        grid-column: 1 / -1;
      }
      ${c('agenda-time')} {
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
      }
      @container (max-width: 32rem) {
        ${c('agenda-day')} {
          grid-template-columns: max-content minmax(0, 1fr);
        }
        ${c('agenda-date')} {
          grid-column: 1 / -1;
        }
        ${c('agenda-items')} {
          grid-column: 1 / -1;
        }
      }
      ${c('agenda-empty')} {
        grid-column: 1 / -1;
        margin: 0;
        text-align: center;
      }

      /* Year view */
      ${c('year')} {
        flex: 1 1 auto;
        min-height: 0;
        overflow: auto;
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(13.5rem, 1fr));
        align-content: start;
      }
      ${c('year-month')} {
        display: flex;
        flex-direction: column;
        min-width: 0;
      }
      ${c('year-month-title')} {
        align-self: flex-start;
        padding: 0;
        margin: 0;
        border: 0;
        background: transparent;
        font: inherit;
        color: inherit;
        cursor: pointer;
      }
      ${c('year-grid')} {
        display: grid;
        grid-template-columns: repeat(7, minmax(0, 1fr));
      }
      ${c('year-weekday')} {
        text-align: center;
        overflow: hidden;
      }
      ${c('year-day')} {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        aspect-ratio: 1;
        min-width: 0;
        padding: 0;
        margin: 0;
        border: 0;
        background: transparent;
        font: inherit;
        color: inherit;
        cursor: pointer;
      }
      ${c('year-dots')} {
        position: absolute;
        bottom: 12%;
        inset-inline-start: 0;
        inset-inline-end: 0;
        display: flex;
        justify-content: center;
        gap: 1px;
        pointer-events: none;
      }
      ${c('year-dot')} {
        width: 4px;
        height: 4px;
        border-radius: 9999px;
        background: var(--jig-planner-color);
      }

      /* Items */
      ${c('item')} {
        display: flex;
        align-items: stretch;
        min-width: 0;
        overflow: hidden;
        user-select: none;
        -webkit-user-select: none;
        touch-action: manipulation;
        cursor: pointer;
        outline-offset: 1px;
      }
      ${c('item')}[data-placement='timed'],
      ${c('item')}[data-placement='point'] {
        position: absolute;
        z-index: 1;
      }
      ${c('item')}[data-placement='point'] {
        height: var(--jig-planner-point-height);
        margin-top: calc(var(--jig-planner-point-height) / -2);
      }
      ${c('item')}[data-ghost] {
        z-index: 5;
        pointer-events: none;
      }
      ${c('item')}[data-source] {
        opacity: 0.45;
      }
      ${c('item')}[data-invalid] {
        cursor: not-allowed;
      }
      ${c('item-content')} {
        display: flex;
        flex-direction: column;
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
      }
      ${c('item')}:not([data-placement='timed']) ${c('item-content')} {
        flex-direction: row;
        align-items: center;
      }
      ${c('item-title')}, ${c('item-time')}, ${c('item-location')} {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      ${c('item')}[data-placement='timed'] {
        min-height: 1.125rem;
      }
      /* The title of an item that runs past its day stays below the sticky head while the item scrolls by. */
      ${c('item')}[data-placement='timed']:is(
      [data-continues-before],
      [data-continues-after]
      ):not([data-compact]) {
        overflow: clip;
        ${c('item-content')} {
          position: sticky;
          top: var(--_planner-head-height, 0px);
          align-self: flex-start;
          max-height: 100%;
        }
      }
      ${c('item')}[data-placement='timed'] ${c('item-title')} {
        white-space: normal;
      }
      ${c('item')}[data-placement='timed'][data-compact] {
        ${c('item-content')} {
          flex-direction: row;
          align-items: center;
        }
        ${c('item-title')} {
          flex: 0 1 auto;
          min-width: 2.5em;
          white-space: nowrap;
        }
        ${c('item-time')} {
          flex: 0 4 auto;
        }
      }
      ${c('item-heading')} {
        display: flex;
        align-items: center;
        min-width: 0;
      }
      ${c('item-heading')} > ${c('item-title')} {
        flex: 1 1 auto;
      }
      ${c('item')}:not([data-placement='timed']) ${c('item-title')} {
        flex: 1 1 auto;
      }
      ${c('item')}:not([data-placement='timed']) ${c('item-time')} {
        flex: none;
      }
      ${c('item-check')} {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
      }
      ${c('item-dot')} {
        flex: none;
        width: 0.5rem;
        height: 0.5rem;
        border-radius: 9999px;
        background: var(--jig-planner-color);
      }
      ${c('item-resize')} {
        position: absolute;
        z-index: 2;
        touch-action: none;
      }
      ${c('item')}[data-placement='timed'] > ${c('item-resize')} {
        inset-inline-start: 0;
        inset-inline-end: 0;
        height: 0.4375rem;
        cursor: ns-resize;
        &[data-edge='start'] {
          top: 0;
        }
        &[data-edge='end'] {
          bottom: 0;
        }
      }
      ${c('item')}[data-placement='all-day'] > ${c('item-resize')} {
        top: 0;
        bottom: 0;
        width: 0.4375rem;
        cursor: ew-resize;
        &[data-edge='start'] {
          inset-inline-start: 0;
        }
        &[data-edge='end'] {
          inset-inline-end: 0;
        }
      }
      ${c('root')}[data-dragging] {
        cursor: grabbing;
        user-select: none;
        -webkit-user-select: none;
        & ${c('item')} {
          cursor: grabbing;
        }
      }
      ${c('root')}[data-dragging='resize'] {
        cursor: ns-resize;
      }
      ${d('more-popover', 'content')} {
        padding: 0.5rem;
      }
    `,
  },
});
export * from './theme-css.js';
