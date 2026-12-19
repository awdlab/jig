import { createControlTemplate } from '@awdlab/jig-themes/api';

/**
 * Theme template of `jig-board`. Class names and where they land:
 * - `board` — the host; it is the horizontal scroller and auto-scrolls while dragging, so give it `overflow-x: auto`. Data attributes: `data-dragging="card|column"` during a pointer drag, `data-readonly`.
 * - `column` — one column section. Data attributes: `data-column-id`, `data-over-limit` (more cards than `limit`), `data-drop-target` (receives the dragged or grabbed card), `data-dragging` (column being dragged), `data-grabbed` (picked up by keyboard).
 * - `column-header` — the column header; draggable when `columnsMovable` is set, then it carries `data-movable`.
 * - `column-handle` — the move handle (a button) at the start of each header while `columnsMovable` is set: the pointer drag handle and the keyboard way to reorder columns. Carries `data-column-handle` (the column id) and `aria-pressed` while picked up.
 * - `column-handle-icon` — its icon (`board-column-move` by default).
 * - `column-title`, `column-count` — title and `count` or `count / limit` of the default header template.
 * - `column-body` — the card list of a column (`data-column-body`); it is the vertical scroller and auto-scrolls while dragging, so give it `overflow-y: auto`.
 * - `show-more` — the `jigButton` below the cards of a column with `shown` set while cards are hidden; carries `data-show-more`.
 * - `column-footer` — wraps the optional footer template.
 * - `card` — one focusable card. Data attributes: `data-card-id`, `data-dragging` (source of a pointer drag), `data-grabbed` (picked up by keyboard).
 * - `drop-indicator` — the insertion marker (`data-drop-indicator`); `data-kind="card"` sits between cards, `data-kind="column"` between columns.
 * - `ghost` — the copy following the pointer; the control positions it `fixed` with `left`/`top`/`width` and `pointer-events: none`, the theme adds elevation and `z-index`. `data-kind="card|column"`.
 * - `add-card`, `add-column` — the add buttons shown by `addCardEnabled` / `addColumnEnabled`.
 * - `sr-only` — the visually hidden live region and keyboard instructions.
 */
export const boardControlTemplate = createControlTemplate({
  scope: 'board',
  classNames: [
    'board',
    'column',
    'column-header',
    'column-handle',
    'column-handle-icon',
    'column-title',
    'column-count',
    'column-body',
    'show-more',
    'column-footer',
    'card',
    'drop-indicator',
    'ghost',
    'add-card',
    'add-column',
    'sr-only',
  ],
  dependencies: [],
});
