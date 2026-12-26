import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  effect,
  inject,
  Injector,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { inlineArrowStep, isRtl, JigTemplate } from '@awdlab/jig/api/ng';
import { JigPt, provideSelf } from '@awdlab/jig/base';
import { JigButton } from '@awdlab/jig/button';
import { JigIcon } from '@awdlab/jig/icon';
import { I18n } from '@awdlab/jig/i18n';
import { boardControlTemplate } from '@awdlab/jig-themes/templates/board';

import { BoardTemplates } from './board-templates';

import type { IconType } from '@awdlab/jig-custom-types';

import type { BoardCard, BoardCardMove, BoardColumn, BoardColumnMove } from './types';

/** Pointer travel in px before a mouse or pen press turns into a drag. */
const DRAG_THRESHOLD = 5;
/** Hold time in ms before a touch press turns into a drag. */
const LONG_PRESS_MS = 300;
/** Touch travel in px during the hold that hands the gesture back to native scrolling. */
const TOUCH_SLOP = 8;
/** Distance in px from a scroller edge where auto-scroll kicks in. */
const EDGE = 48;
/** Auto-scroll speed in px per frame at the very edge. */
const MAX_SPEED = 16;
/** Distance in px beside the board where a drop still lands in the nearest column. */
const SIDE_SLOP = 48;

let boardSeq = 0;

const INTERACTIVE =
  'a, button, input, select, textarea, label, [contenteditable], [role="button"], [role="checkbox"], [role="switch"], [role="link"]';

/** Whether `event` started on interactive content inside `el` rather than on `el` itself. */
function fromInteractive(event: Event, el: Element): boolean {
  const hit = (event.target as Element | null)?.closest(INTERACTIVE);
  return !!hit && hit !== el && el.contains(hit);
}

type CardTarget = { columnId: string; index: number };
type Ghost = { x: number; y: number; width: number; offsetX: number; offsetY: number };
type Session = {
  kind: 'card' | 'column';
  card?: BoardCard;
  column?: BoardColumn;
  el: HTMLElement;
  pointerId: number;
  startX: number;
  startY: number;
  active: boolean;
  touch: boolean;
  timer?: ReturnType<typeof setTimeout>;
};

/** Scroll step for a pointer at `pos` inside `[start, end]`, negative near the start. */
const edgeStep = (pos: number, start: number, end: number): number => {
  const step = (depth: number) => Math.ceil(Math.min(1, depth / EDGE) * MAX_SPEED);
  if (pos < start + EDGE) return -step(start + EDGE - pos);
  if (pos > end - EDGE) return step(pos - end + EDGE);
  return 0;
};

/**
 * A Kanban board: columns of cards that move by pointer, touch or keyboard. It never changes
 * its inputs; apply `cardMoved` with `applyBoardMove` and `columnMoved` with `applyBoardColumnMove`.
 *
 * Mouse and pen drags start after 5px of travel. Touch drags start after a 300ms long press
 * without moving, so a swipe still scrolls the page and the board; `touch-action` stays `auto`.
 * Keyboard: Enter on a focused card emits `cardClicked`, Space picks it up, arrow keys move a
 * preview (Up/Down within the column, Left/Right across columns), Enter or Space drops it and
 * Escape, Tab or any focus loss cancels; every step is announced in a live region.
 * With `columnsMovable`, each column header gets a move handle: drag it (or the header), or
 * focus it and use Space, Left/Right, Enter or Space and Escape the same way.
 * @category control
 */
@Component({
  selector: 'jig-board',
  templateUrl: './board.html',
  imports: [NgTemplateOutlet, JigTemplate, JigPt, JigIcon, JigButton],
  providers: [provideSelf(JigBoard)],
  host: {
    '[attr.data-dragging]':
      'movingColumn() && !columnGrabbed() ? "column" : dragging() ? "card" : null',
    '[attr.data-readonly]': 'readonly() ? "" : null',
    // Firefox makes scroll containers tab stops; without focusable content that stop is the only way to scroll by keyboard.
    '[attr.tabindex]': 'hasTabStops() ? -1 : null',
    '(click)': 'swallowClick($event)',
    '(dragstart)': 'session ? $event.preventDefault() : null',
  },
})
export class JigBoard extends BoardTemplates {
  /**
   * Columns in display order.
   */
  public readonly columns = input.required<readonly BoardColumn[]>();
  /**
   * Cards of all columns; their array order is the display order within a column.
   */
  public readonly cards = input.required<readonly BoardCard[]>();
  /**
   * Disables dragging, keyboard moves and the add buttons; Enter and clicks still emit {@link cardClicked}.
   * @default false
   */
  public readonly readonly = input(false, { transform: booleanAttribute });
  /**
   * Shows an add button below each column that emits {@link cardAddRequested}.
   * @default false
   */
  public readonly showAddCard = input(false, { transform: booleanAttribute });
  /**
   * Shows an add button after the last column that emits {@link columnAddRequested}.
   * @default false
   */
  public readonly showAddColumn = input(false, { transform: booleanAttribute });
  /**
   * Lets columns be reordered, which emits {@link columnMoved}: by dragging the header, or with the
   * keyboard on the move handle each header then shows. Ignored while {@link readonly}.
   * @default false
   */
  public readonly columnsMovable = input(false, { transform: booleanAttribute });
  /**
   * Set a custom icon for the column move handle.
   */
  public readonly iconColumnMove = input<IconType>();
  /**
   * Label of the button that reveals hidden cards of a column with `shown` set; a function gets the
   * number of hidden cards. Defaults to the `board.showMore` translation.
   */
  public readonly labelShowMore = input<string | ((hidden: number) => string)>();

  /**
   * A card was dropped at a new position; drops at the original position emit nothing.
   * Column limits never block it.
   */
  public readonly cardMoved = output<BoardCardMove>();
  /**
   * A card was clicked (not dragged) or Enter was pressed on it while not picked up.
   */
  public readonly cardClicked = output<{ card: BoardCard; event: Event }>();
  /**
   * The add button of a column was clicked.
   */
  public readonly cardAddRequested = output<{ columnId: string }>();
  /**
   * A column was dropped at a new position; needs {@link columnsMovable}.
   */
  public readonly columnMoved = output<BoardColumnMove>();
  /**
   * The add-column button was clicked.
   */
  public readonly columnAddRequested = output<void>();

  protected readonly theme = this.injectThemeTemplate(boardControlTemplate, 'board');
  protected readonly i18n = inject(I18n).translations;
  protected readonly instructionsId = `jig-board-instructions-${++boardSeq}`;
  protected readonly openInstructionsId = `${this.instructionsId}-open`;
  protected readonly columnInstructionsId = `${this.instructionsId}-column`;
  private readonly _document = inject(DOCUMENT);
  private readonly _injector = inject(Injector);
  private readonly _host = this.element.nativeElement as HTMLElement;

  /** The card under a pointer drag or keyboard grab. */
  protected readonly movingCard = signal<BoardCard | null>(null);
  protected readonly grabbed = signal(false);
  protected readonly dragging = computed(() => !!this.movingCard() && !this.grabbed());
  protected readonly cardTarget = signal<CardTarget | null>(null);
  protected readonly movingColumn = signal<BoardColumn | null>(null);
  protected readonly columnTarget = signal<number | null>(null);
  /** The column picked up with the keyboard on its move handle. */
  protected readonly columnGrabbed = signal(false);
  protected readonly ghost = signal<Ghost | null>(null);
  protected readonly announcement = signal('');

  protected session: Session | null = null;
  private _point = { x: 0, y: 0 };
  private _frame = 0;
  private _swallowClick = false;
  private _userSelect = '';
  private _endListeners: (() => void) | null = null;
  private _refocusId: string | null = null;
  private _refocusColumnId: string | null = null;
  /** Cards shown per capped column, kept only while the column's `shown` stays the same. */
  private readonly _shownCounts = signal(new Map<string, { shown: number; count: number }>());

  protected readonly cardsByColumn = computed(() => {
    const map = new Map<string, BoardCard[]>();
    for (const card of this.cards()) {
      const list = map.get(card.columnId);
      if (list) list.push(card);
      else map.set(card.columnId, [card]);
    }
    return map;
  });

  protected readonly hasTabStops = computed(
    () =>
      (!this.readonly() && (this.columnsMovable() || this.showAddCard() || this.showAddColumn())) ||
      this.columns().some(column => this.count(column) > 0)
  );

  /** Where the card drop indicator sits: before `beforeId`, or at the end when it is null. */
  protected readonly cardIndicator = computed(() => {
    const target = this.cardTarget();
    const card = this.movingCard();
    if (!target || !card) return null;
    const rest = this.shownRest(target.columnId, card);
    return { columnId: target.columnId, beforeId: rest[target.index]?.id ?? null };
  });

  /** Where the column drop indicator sits: before `beforeId`, or at the end when it is null. */
  protected readonly columnIndicator = computed(() => {
    const index = this.columnTarget();
    const column = this.movingColumn();
    if (index === null || !column) return null;
    const rest = this.columns().filter(c => c.id !== column.id);
    return { beforeId: rest[index]?.id ?? null };
  });

  constructor() {
    super();
    inject(DestroyRef).onDestroy(() => this.endSession(false));
    effect(() => {
      const cards = this.cards();
      const columns = this.columns();
      untracked(() => this.dropStaleState(cards, columns));
    });
    effect(() => {
      if (this.readonly()) untracked(() => this.cancelMove());
    });
  }

  /** Cancels any keyboard grab or pointer drag. */
  private cancelMove(): void {
    if (this.grabbed()) this.cancelGrab();
    else if (this.columnGrabbed()) this.cancelColumnGrab();
    else this.endSession(false);
  }

  /** Cancels a grab or drag whose card or column changed or vanished, and refocuses a moved card. */
  private dropStaleState(cards: readonly BoardCard[], columns: readonly BoardColumn[]): void {
    const card = this.movingCard() ?? this.session?.card;
    const target = this.cardTarget();
    const current = card && cards.find(c => c.id === card.id);
    const stale =
      (card && current?.columnId !== card.columnId) ||
      (target && !columns.some(c => c.id === target.columnId));
    const column = this.movingColumn() ?? this.session?.column;
    if (stale || (column && !columns.some(c => c.id === column.id))) this.cancelMove();
    const columnId = this._refocusColumnId;
    if (columnId) {
      this._refocusColumnId = null;
      afterNextRender(() => this.refocusColumn(columnId), { injector: this._injector });
    }
    const id = this._refocusId;
    if (!id) return;
    this._refocusId = null;
    afterNextRender(() => this.refocus(id), { injector: this._injector });
  }

  /** Focuses the card with `id` after the next render, if it is shown; e.g. after applying a move. */
  public focusCard(id: string): void {
    afterNextRender(() => this.cardElement(id)?.focus(), { injector: this._injector });
  }

  private refocus(id: string): void {
    const active = this._document.activeElement;
    if (active && active !== this._document.body && !this._host.contains(active)) return;
    this.cardElement(id)?.focus();
  }

  private refocusColumn(id: string): void {
    const active = this._document.activeElement;
    if (active && active !== this._document.body && !this._host.contains(active)) return;
    Array.from(this._host.querySelectorAll<HTMLElement>('[data-column-handle]'))
      .find(el => el.dataset['columnHandle'] === id)
      ?.focus();
  }

  private cardElement(id: string): HTMLElement | undefined {
    return Array.from(this._host.querySelectorAll<HTMLElement>('[data-card-id]')).find(
      el => el.dataset['cardId'] === id
    );
  }

  protected overLimit(column: BoardColumn): boolean {
    return column.limit !== undefined && this.count(column) > column.limit;
  }

  protected count(column: BoardColumn): number {
    return this.cardsByColumn().get(column.id)?.length ?? 0;
  }

  private shownCount(column: BoardColumn): number {
    if (column.shown === undefined) return Infinity;
    const state = this._shownCounts().get(column.id);
    return state?.shown === column.shown ? state.count : column.shown;
  }

  private setShownCount(column: BoardColumn, count: number): void {
    const shown = column.shown;
    if (shown === undefined) return;
    this._shownCounts.update(map => new Map(map).set(column.id, { shown, count }));
  }

  protected visibleCards(column: BoardColumn): BoardCard[] {
    return (this.cardsByColumn().get(column.id) ?? []).slice(0, this.shownCount(column));
  }

  protected hiddenCount(column: BoardColumn): number {
    return Math.max(0, this.count(column) - this.shownCount(column));
  }

  protected showMoreText(hidden: number): string {
    const label = this.labelShowMore();
    if (typeof label === 'function') return label(hidden);
    return label ?? this.i18n['board_showMore']();
  }

  /** Reveals the next cards; focus moves to the first of them once the button disappears. */
  protected showMore(column: BoardColumn): void {
    const count = this.shownCount(column);
    const step = Math.max(1, column.showMoreStep ?? column.shown ?? 1);
    this.setShownCount(column, count + step);
    const first = this.cardsByColumn().get(column.id)?.[count];
    if (first && !this.hiddenCount(column)) this.focusCard(first.id);
  }

  protected onCardPointerDown(event: PointerEvent, card: BoardCard): void {
    this.startSession(event, { kind: 'card', card });
  }

  protected onColumnPointerDown(event: PointerEvent, column: BoardColumn): void {
    if (this.columnsMovable() && !this.columnGrabbed()) {
      this.startSession(event, { kind: 'column', column });
    }
  }

  /** Keys on a column's move handle: Space picks up, Left/Right preview, Enter drops, Escape cancels. */
  protected onColumnHandleKeydown(event: KeyboardEvent, column: BoardColumn): void {
    if (event.repeat && (event.key === ' ' || event.key === 'Enter')) {
      event.preventDefault();
      return;
    }
    const moving = this.columnGrabbed() ? this.movingColumn() : null;
    if (!moving) {
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        if (!this.readonly() && !this.session && !this.movingCard()) this.grabColumn(column);
      }
      return;
    }
    if (moving.id !== column.id) return;
    const index = this.columnTarget() ?? this.columnIndex(column);
    switch (event.key) {
      case 'Enter':
      case ' ':
        event.preventDefault();
        this.dropColumn();
        return;
      case 'Escape':
        event.preventDefault();
        this.cancelColumnGrab();
        return;
      case 'ArrowLeft':
      case 'ArrowRight':
      case 'Home':
      case 'End': {
        event.preventDefault();
        const max = this.columns().length - 1;
        const step = inlineArrowStep(event.currentTarget as Element, event.key);
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? max : index + step;
        this.previewColumn(Math.max(0, Math.min(max, next)));
        return;
      }
    }
  }

  protected onColumnHandleFocusOut(column: BoardColumn): void {
    if (this.columnGrabbed() && this.movingColumn()?.id === column.id) this.cancelColumnGrab();
  }

  private columnIndex(column: BoardColumn): number {
    return Math.max(
      0,
      this.columns().findIndex(c => c.id === column.id)
    );
  }

  private grabColumn(column: BoardColumn): void {
    this.clearRefocus();
    const index = this.columnIndex(column);
    this.movingColumn.set(column);
    this.columnGrabbed.set(true);
    this.columnTarget.set(index);
    this.announceColumn('board_columnGrabbed', column, index);
  }

  private previewColumn(index: number): void {
    const column = this.movingColumn();
    if (!column) return;
    this.columnTarget.set(index);
    this.announceColumn('board_columnMoved', column, index);
    afterNextRender(
      () =>
        this._host
          .querySelector('[data-drop-indicator][data-kind="column"]')
          ?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }),
      { injector: this._injector }
    );
  }

  private dropColumn(): void {
    const column = this.movingColumn();
    const index = this.columnTarget();
    this.resetColumn();
    if (!column || index === null) return;
    this.announceColumn('board_columnDropped', column, index);
    const current = this.columns().find(c => c.id === column.id);
    if (!current || index === this.columnIndex(current)) return;
    this._refocusColumnId = current.id;
    this.columnMoved.emit({ column: current, index });
  }

  private cancelColumnGrab(): void {
    const column = this.movingColumn();
    this.resetColumn();
    if (column) this.announcement.set(this.i18n['board_columnCancelled']({ title: column.title }));
  }

  private resetColumn(): void {
    this.movingColumn.set(null);
    this.columnGrabbed.set(false);
    this.columnTarget.set(null);
  }

  private announceColumn(
    key: 'board_columnGrabbed' | 'board_columnMoved' | 'board_columnDropped',
    column: BoardColumn,
    index: number
  ): void {
    this.announcement.set(
      this.i18n[key]({ title: column.title, position: index + 1, total: this.columns().length })
    );
  }

  protected onCardClick(event: Event, card: BoardCard): void {
    if (this._swallowClick || fromInteractive(event, event.currentTarget as Element)) return;
    this.cardClicked.emit({ card, event });
  }

  protected swallowClick(event: Event): void {
    if (!this._swallowClick) return;
    this._swallowClick = false;
    event.preventDefault();
    event.stopPropagation();
  }

  protected onCardKeydown(event: KeyboardEvent, card: BoardCard): void {
    if (event.target !== event.currentTarget || this.columnGrabbed()) return;
    if (event.repeat && (event.key === ' ' || event.key === 'Enter')) {
      event.preventDefault();
      return;
    }
    const moving = this.grabbed() ? this.movingCard() : null;
    if (!moving) {
      if (event.key === 'Enter') {
        event.preventDefault();
        if (!this.movingCard()) this.cardClicked.emit({ card, event });
      } else if (event.key === ' ') {
        event.preventDefault();
        if (!this.readonly() && !this.session && !this.movingCard()) this.grab(card);
      }
      return;
    }
    if (moving.id !== card.id) return;
    const target = this.cardTarget() ?? this.origin(card);
    const columns = this.columns();
    const col = columns.findIndex(c => c.id === target.columnId);
    switch (event.key) {
      case 'Enter':
      case ' ':
        event.preventDefault();
        this.dropGrabbed();
        return;
      case 'Escape':
        event.preventDefault();
        this.cancelGrab();
        return;
      case 'ArrowUp':
      case 'ArrowDown': {
        event.preventDefault();
        const max = this.shownRest(target.columnId, card).length;
        const step = event.key === 'ArrowUp' ? -1 : 1;
        this.preview({ ...target, index: Math.max(0, Math.min(max, target.index + step)) });
        return;
      }
      case 'ArrowLeft':
      case 'ArrowRight': {
        event.preventDefault();
        const next = columns[col + inlineArrowStep(event.currentTarget as Element, event.key)];
        if (!next) return;
        const max = this.shownRest(next.id, card).length;
        this.preview({ columnId: next.id, index: Math.min(max, target.index) });
        return;
      }
    }
  }

  protected onCardFocusOut(card: BoardCard): void {
    if (this.grabbed() && this.movingCard()?.id === card.id) this.cancelGrab();
  }

  private grab(card: BoardCard): void {
    this.clearRefocus();
    const target = this.origin(card);
    this.movingCard.set(card);
    this.grabbed.set(true);
    this.cardTarget.set(target);
    this.announce('board_grabbed', card, target);
  }

  private preview(target: CardTarget): void {
    const card = this.movingCard();
    if (!card) return;
    this.cardTarget.set(target);
    this.announce('board_moved', card, target);
    afterNextRender(
      () =>
        this._host
          .querySelector('[data-drop-indicator]')
          ?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }),
      { injector: this._injector }
    );
  }

  private dropGrabbed(): void {
    const card = this.movingCard();
    const target = this.cardTarget();
    this.resetCard();
    if (!card || !target) return;
    this.announce('board_dropped', card, target);
    this.commitCard(card, target, true);
  }

  private cancelGrab(): void {
    const card = this.movingCard();
    this.resetCard();
    if (card) this.announcement.set(this.i18n['board_cancelled']({ title: this.title(card) }));
  }

  private resetCard(): void {
    this.movingCard.set(null);
    this.grabbed.set(false);
    this.cardTarget.set(null);
  }

  private announce(
    key: 'board_grabbed' | 'board_moved' | 'board_dropped',
    card: BoardCard,
    target: CardTarget
  ): void {
    const column = this.columns().find(c => c.id === target.columnId);
    this.announcement.set(
      this.i18n[key]({
        title: this.title(card),
        column: column?.title ?? target.columnId,
        position: target.index + 1,
        total: this.rest(target.columnId, card).length + 1,
      })
    );
  }

  private title(card: BoardCard): string {
    return card.title ?? card.id;
  }

  /** Cards of a column without the given card. */
  private rest(columnId: string, card: BoardCard): BoardCard[] {
    return (this.cardsByColumn().get(columnId) ?? []).filter(c => c.id !== card.id);
  }

  /** Shown cards of a column without the given card; hidden cards all come after them. */
  private shownRest(columnId: string, card: BoardCard): BoardCard[] {
    const column = this.columns().find(c => c.id === columnId);
    return (column ? this.visibleCards(column) : []).filter(c => c.id !== card.id);
  }

  private origin(card: BoardCard): CardTarget {
    const index = (this.cardsByColumn().get(card.columnId) ?? []).findIndex(c => c.id === card.id);
    return { columnId: card.columnId, index: Math.max(0, index) };
  }

  private commitCard(moving: BoardCard, target: CardTarget, refocus: boolean): void {
    const card = this.cards().find(c => c.id === moving.id);
    if (!card || !this.columns().some(c => c.id === target.columnId)) return;
    const from = this.origin(card);
    if (from.columnId === target.columnId && from.index === target.index) return;
    this._refocusId = refocus ? card.id : null;
    const column = this.columns().find(c => c.id === target.columnId);
    if (column && target.index >= this.shownCount(column)) {
      this.setShownCount(column, target.index + 1);
    }
    this.cardMoved.emit({ card, toColumnId: target.columnId, index: target.index });
  }

  /** Drops a pending refocus from a move the consumer never applied. */
  private clearRefocus(): void {
    this._refocusId = null;
    this._refocusColumnId = null;
  }

  private startSession(event: PointerEvent, item: Pick<Session, 'kind' | 'card' | 'column'>): void {
    this.clearRefocus();
    const busy = this.session || this.movingCard() || this.columnGrabbed();
    if (this.readonly() || busy || event.button > 0) return;
    const el = event.currentTarget as HTMLElement;
    const onHandle = !!(event.target as Element | null)?.closest('[data-column-handle]');
    if (fromInteractive(event, el) && !onHandle) return;
    const session: Session = {
      ...item,
      el,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      active: false,
      touch: event.pointerType === 'touch',
    };
    this.session = session;
    this._point = { x: event.clientX, y: event.clientY };
    if (session.touch) session.timer = setTimeout(() => this.activate(), LONG_PRESS_MS);

    const move = (e: PointerEvent) => {
      if (e.pointerId !== session.pointerId) return;
      this._point = { x: e.clientX, y: e.clientY };
      if (!session.active) {
        const distance = Math.hypot(e.clientX - session.startX, e.clientY - session.startY);
        if (session.touch) {
          if (distance > TOUCH_SLOP) this.endSession(false);
          return;
        }
        if (distance < DRAG_THRESHOLD) return;
        this.activate();
      }
      this.updateDrag();
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId === session.pointerId) this.endSession(session.active);
    };
    const cancel = () => this.endSession(false);
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !session.active) return;
      e.preventDefault();
      this.endSession(false);
    };
    // Once a drag is active, blocking touchmove keeps the browser from scrolling.
    const touchmove = (e: TouchEvent) => {
      if (session.active && e.cancelable) e.preventDefault();
    };
    const contextmenu = (e: Event) => {
      if (session.touch) e.preventDefault();
    };
    const doc = this._document;
    const win = doc.defaultView;
    win?.addEventListener('blur', cancel);
    doc.addEventListener('pointermove', move);
    doc.addEventListener('pointerup', up);
    doc.addEventListener('pointercancel', cancel);
    doc.addEventListener('keydown', key, true);
    doc.addEventListener('touchmove', touchmove, { passive: false });
    doc.addEventListener('contextmenu', contextmenu);
    this._endListeners = () => {
      doc.removeEventListener('pointermove', move);
      doc.removeEventListener('pointerup', up);
      doc.removeEventListener('pointercancel', cancel);
      doc.removeEventListener('keydown', key, true);
      doc.removeEventListener('touchmove', touchmove);
      doc.removeEventListener('contextmenu', contextmenu);
      win?.removeEventListener('blur', cancel);
    };
  }

  private activate(): void {
    const session = this.session;
    if (!session || session.active) return;
    session.active = true;
    const rect = session.el.getBoundingClientRect();
    const { x, y } = this._point;
    this.ghost.set({
      x: rect.left,
      y: rect.top,
      width: rect.width,
      offsetX: session.startX - rect.left,
      offsetY: session.startY - rect.top,
    });
    if (session.card) this.movingCard.set(session.card);
    if (session.column) this.movingColumn.set(session.column);
    this._userSelect = this._document.body.style.userSelect;
    this._document.body.style.userSelect = 'none';
    this._document.getSelection()?.removeAllRanges();
    this._point = { x, y };
    this.updateDrag();
    this._frame = requestAnimationFrame(this.autoScroll);
  }

  private readonly autoScroll = () => {
    if (!this.session?.active) return;
    const { x, y } = this._point;
    const board = this._host.getBoundingClientRect();
    const dx = edgeStep(x, board.left, board.right);
    if (dx) this._host.scrollLeft += dx;
    if (this.session.kind === 'card') this.scrollVertically(y);
    this.updateDrag();
    this._frame = requestAnimationFrame(this.autoScroll);
  };

  /** Scrolls the innermost scroller that can still move: the column body, its ancestors, then the page. */
  private scrollVertically(y: number): void {
    const page = this._document.scrollingElement;
    const viewHeight = page?.clientHeight ?? 0;
    const body = this.hit()?.querySelector('[data-column-body]');
    for (let el: Element | null = body ?? this._host; el; el = el.parentElement) {
      const { overflowY, position } = getComputedStyle(el);
      const isPage = el === page;
      const locked = overflowY === 'hidden' || overflowY === 'clip';
      if (locked && (isPage || el === this._document.body)) return;
      // Off every column only the page scrolls, so a sticky header above the board does not block it.
      if (isPage || (body && (overflowY === 'auto' || overflowY === 'scroll'))) {
        const rect = el.getBoundingClientRect();
        const dy = isPage
          ? edgeStep(y, 0, viewHeight)
          : edgeStep(y, Math.max(0, rect.top), Math.min(viewHeight, rect.bottom));
        const before = el.scrollTop;
        if (dy) el.scrollBy({ top: dy, behavior: 'instant' });
        if (el.scrollTop !== before) return;
      }
      // The page behind a fixed layer, such as a dialog, stays where it is.
      if (position === 'fixed') return;
    }
  }

  /** The column under the pointer, else the nearest one while the pointer is on the board or just beside it. */
  private hit(): HTMLElement | null {
    const { x, y } = this._point;
    const board = this._host.getBoundingClientRect();
    const inside = Math.max(board.left + 1, Math.min(board.right - 1, x));
    if (Math.abs(x - inside) > SIDE_SLOP) return null;
    const el = this._document.elementFromPoint(inside, y);
    if (!el || !this._host.contains(el)) return null;
    const under = el.closest<HTMLElement>('[data-column-id]');
    if (under && this._host.contains(under)) return under;
    const distance = (column: HTMLElement) => {
      const r = column.getBoundingClientRect();
      return Math.max(r.left - x, x - r.right);
    };
    return Array.from(
      this._host.querySelectorAll<HTMLElement>(':scope > [data-column-id]')
    ).reduce<HTMLElement | null>(
      (best, column) => (best && distance(best) <= distance(column) ? best : column),
      null
    );
  }

  private updateDrag(): void {
    const { x, y } = this._point;
    this.ghost.update(g => g && { ...g, x: x - g.offsetX, y: y - g.offsetY });
    const card = this.movingCard();
    if (card) {
      const column = this.hit();
      if (!column) return this.cardTarget.set(null);
      const others = Array.from(column.querySelectorAll<HTMLElement>('[data-card-id]')).filter(
        el => el.dataset['cardId'] !== card.id
      );
      const index = others.filter(el => {
        const r = el.getBoundingClientRect();
        return r.top + r.height / 2 < y;
      }).length;
      this.cardTarget.set({ columnId: column.dataset['columnId'] ?? '', index });
      return;
    }
    const column = this.movingColumn();
    if (!column) return;
    const rtl = isRtl(this._host);
    const others = Array.from(
      this._host.querySelectorAll<HTMLElement>(':scope > [data-column-id]')
    ).filter(el => el.dataset['columnId'] !== column.id);
    this.columnTarget.set(
      others.filter(el => {
        const r = el.getBoundingClientRect();
        const mid = r.left + r.width / 2;
        return rtl ? mid > x : mid < x;
      }).length
    );
  }

  private endSession(commit: boolean): void {
    const session = this.session;
    if (!session) return;
    this.session = null;
    clearTimeout(session.timer);
    cancelAnimationFrame(this._frame);
    this._endListeners?.();
    this._endListeners = null;
    if (!session.active) return;
    this._document.body.style.userSelect = this._userSelect;
    this._swallowClick = true;
    setTimeout(() => (this._swallowClick = false));
    const card = this.movingCard();
    const cardTarget = this.cardTarget();
    const column = this.movingColumn();
    const columnTarget = this.columnTarget();
    const focused = this._document.activeElement === session.el;
    this.resetCard();
    this.movingColumn.set(null);
    this.columnTarget.set(null);
    this.ghost.set(null);
    if (!commit) return;
    if (card && cardTarget) this.commitCard(card, cardTarget, focused);
    const columns = this.columns();
    const current = column && columns.find(c => c.id === column.id);
    if (current && columnTarget !== null && columnTarget !== columns.indexOf(current)) {
      this.columnMoved.emit({ column: current, index: columnTarget });
    }
  }
}
