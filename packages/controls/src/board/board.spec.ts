import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideJigControls } from '@awdlab/jig/api/ng';
import { I18n } from '@awdlab/jig/i18n';
import { nova } from '@awdlab/jig-themes/nova';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { JigBoard } from './board';
import { applyBoardColumnMove, applyBoardMove } from './move';

import type { BoardCard, BoardCardMove, BoardColumn, BoardColumnMove } from './types';

const COLUMNS: BoardColumn[] = [
  { id: 'todo', title: 'Todo' },
  { id: 'doing', title: 'Doing', limit: 1 },
  { id: 'done', title: 'Done' },
];
const CARDS: BoardCard[] = [
  { id: 'a', columnId: 'todo', title: 'A' },
  { id: 'b', columnId: 'todo', title: 'B' },
  { id: 'c', columnId: 'doing', title: 'C' },
  { id: 'd', columnId: 'todo', title: 'D' },
];

@Component({
  imports: [JigBoard],
  template: `
    <jig-board
      [columns]="columns()"
      [cards]="cards()"
      [readonly]="readonly()"
      addCardEnabled
      addColumnEnabled
      [columnsMovable]="columnsMovable()"
      [showMoreLabel]="showMoreLabel()"
      (cardMoved)="moves.push($event)"
      (cardClicked)="clicks.push($event.card.id)"
      (columnMoved)="columnMoves.push($event)"
    />
  `,
})
class Host {
  public columns = signal(COLUMNS);
  public cards = signal(CARDS);
  public readonly = signal(false);
  public columnsMovable = signal(false);
  public showMoreLabel = signal<string | ((hidden: number) => string) | undefined>(undefined);
  public moves: BoardCardMove[] = [];
  public clicks: string[] = [];
  public columnMoves: BoardColumnMove[] = [];
}

const original = document.elementFromPoint;
afterEach(() => {
  document.elementFromPoint = original;
});

beforeEach(() => {
  TestBed.configureTestingModule({
    providers: [provideJigControls({ theme: { preset: nova }, disableAnimations: true })],
  });
});

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const root = fixture.nativeElement as HTMLElement;
  const column = (id: string) => root.querySelector<HTMLElement>(`[data-column-id="${id}"]`)!;
  const card = (id: string) => root.querySelector<HTMLElement>(`[data-card-id="${id}"]`)!;
  const press = (el: HTMLElement, key: string, repeat = false) => {
    el.dispatchEvent(
      new KeyboardEvent('keydown', { key, repeat, bubbles: true, cancelable: true })
    );
    fixture.detectChanges();
  };
  return { fixture, host: fixture.componentInstance, root, column, card, press };
}

function pointer(target: EventTarget, type: string, x: number, y: number) {
  const event = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y });
  Object.defineProperties(event, {
    pointerId: { value: 1 },
    pointerType: { value: 'mouse' },
  });
  target.dispatchEvent(event);
}

function rect(el: HTMLElement, top: number, height: number, left = 0) {
  el.getBoundingClientRect = () => new DOMRect(left, top, 100, height);
}

/** Drags a card with the mouse and drops it while the pointer is over the given column. */
function drag(ctx: ReturnType<typeof setup>, cardId: string, columnId: string, y: number) {
  document.elementFromPoint = () => ctx.column(columnId);
  pointer(ctx.card(cardId), 'pointerdown', 0, 0);
  pointer(document, 'pointermove', 20, y);
  ctx.fixture.detectChanges();
  pointer(document, 'pointerup', 20, y);
  ctx.fixture.detectChanges();
}

describe('jig-board', () => {
  it('renders columns and cards in order', () => {
    const { root, column } = setup();
    const ids = (els: NodeListOf<HTMLElement>) => Array.from(els).map(el => el.dataset['cardId']);
    expect(
      Array.from(root.querySelectorAll<HTMLElement>('[data-column-id]')).map(
        el => el.dataset['columnId']
      )
    ).toEqual(['todo', 'doing', 'done']);
    expect(ids(column('todo').querySelectorAll('[data-card-id]'))).toEqual(['a', 'b', 'd']);
    expect(ids(column('doing').querySelectorAll('[data-card-id]'))).toEqual(['c']);
    expect(column('done').querySelectorAll('[data-card-id]').length).toBe(0);
  });

  it('emits cardMoved with target index on drop', () => {
    const ctx = setup();
    rect(ctx.card('c'), 0, 20);
    drag(ctx, 'a', 'doing', 5);
    expect(ctx.host.moves).toEqual([{ card: CARDS[0], toColumnId: 'doing', index: 0 }]);
    expect(ctx.host.cards()).toBe(CARDS);
    expect(CARDS[0]!.columnId).toBe('todo');
  });

  it('pointer drop at the same position emits nothing', () => {
    const ctx = setup();
    rect(ctx.card('a'), 0, 20);
    rect(ctx.card('b'), 20, 20);
    rect(ctx.card('d'), 40, 20);
    drag(ctx, 'a', 'todo', 5);
    expect(ctx.host.moves).toEqual([]);
  });

  it('keyboard grab, ArrowRight, Enter emits once', () => {
    const { host, card, column, press } = setup();
    card('a').focus();
    press(card('a'), ' ');
    expect(card('a').hasAttribute('data-grabbed')).toBe(true);
    press(card('a'), 'ArrowRight');
    expect(column('doing').hasAttribute('data-drop-target')).toBe(true);
    expect(column('doing').querySelector('[data-drop-indicator]')).not.toBeNull();
    press(card('a'), 'Enter');
    expect(host.moves).toEqual([{ card: CARDS[0], toColumnId: 'doing', index: 0 }]);
    expect(card('a').hasAttribute('data-grabbed')).toBe(false);
  });

  it('keyboard ArrowDown moves the preview within the column', () => {
    const { host, card, press } = setup();
    press(card('a'), ' ');
    press(card('a'), 'ArrowDown');
    press(card('a'), 'ArrowDown');
    press(card('a'), 'ArrowDown');
    press(card('a'), 'Enter');
    expect(host.moves).toEqual([{ card: CARDS[0], toColumnId: 'todo', index: 2 }]);
  });

  it('keyboard drop at the same position emits nothing', () => {
    const { host, card, press } = setup();
    press(card('b'), ' ');
    press(card('b'), 'Enter');
    expect(host.moves).toEqual([]);
  });

  it('Escape after grab emits nothing', () => {
    const { host, card, press, root } = setup();
    press(card('a'), ' ');
    press(card('a'), 'ArrowRight');
    press(card('a'), 'Escape');
    expect(card('a').hasAttribute('data-grabbed')).toBe(false);
    expect(root.querySelector('[data-drop-indicator]')).toBeNull();
    press(card('a'), ' ');
    press(card('a'), 'Escape');
    expect(host.moves).toEqual([]);
  });

  it('focus loss after grab cancels', () => {
    const { host, card, press, fixture } = setup();
    press(card('a'), ' ');
    press(card('a'), 'ArrowRight');
    card('a').dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    fixture.detectChanges();
    expect(card('a').hasAttribute('data-grabbed')).toBe(false);
    expect(host.moves).toEqual([]);
  });

  it('readonly disables drag and add', () => {
    const ctx = setup();
    ctx.host.readonly.set(true);
    ctx.fixture.detectChanges();
    ctx.press(ctx.card('a'), ' ');
    expect(ctx.card('a').hasAttribute('data-grabbed')).toBe(false);
    drag(ctx, 'a', 'done', 5);
    expect(ctx.host.moves).toEqual([]);
    expect(ctx.root.querySelector('[data-add-card]')).toBeNull();
    expect(ctx.root.querySelector('[data-add-column]')).toBeNull();
  });

  it('column above limit still emits', () => {
    const { host, card, column, press, fixture } = setup();
    expect(column('doing').hasAttribute('data-over-limit')).toBe(false);
    press(card('a'), ' ');
    press(card('a'), 'ArrowRight');
    press(card('a'), 'Enter');
    expect(host.moves.length).toBe(1);
    host.cards.set(applyBoardMove(host.cards(), host.moves[0]!));
    fixture.detectChanges();
    expect(column('doing').hasAttribute('data-over-limit')).toBe(true);
  });

  it('empty column is a drop target', () => {
    const ctx = setup();
    drag(ctx, 'a', 'done', 5);
    expect(ctx.host.moves).toEqual([{ card: CARDS[0], toColumnId: 'done', index: 0 }]);
    ctx.press(ctx.card('b'), ' ');
    ctx.press(ctx.card('b'), 'ArrowRight');
    ctx.press(ctx.card('b'), 'ArrowRight');
    ctx.press(ctx.card('b'), 'Enter');
    expect(ctx.host.moves[1]).toEqual({ card: CARDS[1], toColumnId: 'done', index: 0 });
  });

  it('Enter emits cardClicked and Space grabs', () => {
    const { host, card, press } = setup();
    press(card('a'), 'Enter');
    expect(host.clicks).toEqual(['a']);
    expect(card('a').hasAttribute('data-grabbed')).toBe(false);
    press(card('a'), ' ', true);
    expect(card('a').hasAttribute('data-grabbed')).toBe(false);
    press(card('a'), ' ');
    expect(card('a').hasAttribute('data-grabbed')).toBe(true);
    press(card('a'), 'Enter');
    expect(host.clicks).toEqual(['a']);
  });

  it('no cardClicked after a drag released over the source card', () => {
    const ctx = setup();
    rect(ctx.card('a'), 0, 20);
    rect(ctx.card('b'), 20, 20);
    rect(ctx.card('d'), 40, 20);
    drag(ctx, 'a', 'todo', 5);
    ctx.card('a').click();
    expect(ctx.host.clicks).toEqual([]);
    ctx.card('a').click();
    expect(ctx.host.clicks).toEqual(['a']);
  });

  it('card removed mid-grab cancels the grab', () => {
    const { host, card, press, fixture } = setup();
    press(card('a'), ' ');
    press(card('a'), 'ArrowRight');
    host.cards.set(CARDS.filter(c => c.id !== 'a'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[data-drop-indicator]')).toBeNull();
    press(card('b'), ' ');
    press(card('b'), 'ArrowRight');
    press(card('b'), 'Enter');
    expect(host.moves).toEqual([{ card: CARDS[1], toColumnId: 'doing', index: 0 }]);
  });

  it('target column removed mid-grab cancels the grab', () => {
    const { host, card, press, fixture } = setup();
    press(card('a'), ' ');
    press(card('a'), 'ArrowRight');
    host.columns.set(COLUMNS.filter(c => c.id !== 'doing'));
    fixture.detectChanges();
    expect(card('a').hasAttribute('data-grabbed')).toBe(false);
    press(card('a'), 'Enter');
    expect(host.moves).toEqual([]);
    expect(host.clicks).toEqual(['a']);
  });

  it('refocuses the card after a keyboard move is applied', async () => {
    const { host, card, press, fixture } = setup();
    card('a').focus();
    press(card('a'), ' ');
    press(card('a'), 'ArrowRight');
    press(card('a'), 'Enter');
    host.cards.set(applyBoardMove(host.cards(), host.moves[0]!));
    fixture.detectChanges();
    await fixture.whenStable();
    expect(card('a').closest('[data-column-id]')!.getAttribute('data-column-id')).toBe('doing');
    expect(document.activeElement).toBe(card('a'));
  });

  it('window blur cancels a pointer drag', () => {
    const ctx = setup();
    document.elementFromPoint = () => ctx.column('done');
    pointer(ctx.card('a'), 'pointerdown', 0, 0);
    pointer(document, 'pointermove', 20, 5);
    window.dispatchEvent(new Event('blur'));
    pointer(document, 'pointerup', 20, 5);
    ctx.fixture.detectChanges();
    expect(ctx.host.moves).toEqual([]);
    expect(ctx.root.querySelector('jig-board')!.hasAttribute('data-dragging')).toBe(false);
  });

  it('columnsMovable enables column header drag', () => {
    const ctx = setup();
    const header = () => ctx.column('doing').firstElementChild as HTMLElement;
    const dragColumn = () => {
      rect(ctx.column('todo'), 0, 100, 0);
      rect(ctx.column('done'), 0, 100, 200);
      pointer(header(), 'pointerdown', 150, 5);
      pointer(document, 'pointermove', 20, 5);
      ctx.fixture.detectChanges();
      pointer(document, 'pointerup', 20, 5);
      ctx.fixture.detectChanges();
    };
    dragColumn();
    expect(ctx.host.columnMoves).toEqual([]);
    ctx.host.columnsMovable.set(true);
    ctx.fixture.detectChanges();
    expect(header().hasAttribute('data-movable')).toBe(true);
    dragColumn();
    expect(ctx.host.columnMoves).toEqual([{ column: COLUMNS[1], index: 0 }]);
  });
  it('no cardClicked for clicks on interactive content inside a card', () => {
    const { host, card } = setup();
    const button = document.createElement('button');
    card('a').appendChild(button);
    button.click();
    expect(host.clicks).toEqual([]);
    card('a').click();
    expect(host.clicks).toEqual(['a']);
  });

  it('an ignored keyboard move does not steal focus on a later move', async () => {
    const ctx = setup();
    ctx.card('a').focus();
    ctx.press(ctx.card('a'), ' ');
    ctx.press(ctx.card('a'), 'ArrowRight');
    ctx.press(ctx.card('a'), 'Enter');
    expect(ctx.host.moves.length).toBe(1);
    ctx.card('a').blur();
    drag(ctx, 'b', 'done', 5);
    expect(ctx.host.moves.length).toBe(2);
    ctx.host.cards.set(applyBoardMove(ctx.host.cards(), ctx.host.moves[1]!));
    ctx.fixture.detectChanges();
    await ctx.fixture.whenStable();
    expect(document.activeElement).not.toBe(ctx.card('a'));
  });

  it('an ignored keyboard move does not refocus on a later unrelated input change', async () => {
    const ctx = setup();
    ctx.card('a').focus();
    ctx.press(ctx.card('a'), ' ');
    ctx.press(ctx.card('a'), 'ArrowRight');
    ctx.press(ctx.card('a'), 'Enter');
    expect(ctx.host.moves.length).toBe(1);
    ctx.press(ctx.card('b'), ' ');
    ctx.press(ctx.card('b'), 'Escape');
    ctx.card('a').blur();
    ctx.host.columns.set([...COLUMNS]);
    ctx.fixture.detectChanges();
    await ctx.fixture.whenStable();
    expect(document.activeElement).not.toBe(ctx.card('a'));
  });

  it('readonly turning on mid-grab cancels the grab', () => {
    const { host, card, press, fixture } = setup();
    press(card('a'), ' ');
    press(card('a'), 'ArrowRight');
    host.readonly.set(true);
    fixture.detectChanges();
    expect(card('a').hasAttribute('data-grabbed')).toBe(false);
    press(card('a'), 'Enter');
    expect(host.moves).toEqual([]);
  });

  it('readonly turning on mid-drag drops nothing', () => {
    const ctx = setup();
    document.elementFromPoint = () => ctx.column('done');
    pointer(ctx.card('a'), 'pointerdown', 0, 0);
    pointer(document, 'pointermove', 20, 5);
    ctx.fixture.detectChanges();
    ctx.host.readonly.set(true);
    ctx.fixture.detectChanges();
    pointer(document, 'pointerup', 20, 5);
    ctx.fixture.detectChanges();
    expect(ctx.host.moves).toEqual([]);
  });

  it('Enter during a pointer drag emits no cardClicked', () => {
    const ctx = setup();
    document.elementFromPoint = () => ctx.column('done');
    pointer(ctx.card('a'), 'pointerdown', 0, 0);
    pointer(document, 'pointermove', 20, 5);
    ctx.fixture.detectChanges();
    ctx.press(ctx.card('a'), 'Enter');
    expect(ctx.host.clicks).toEqual([]);
    pointer(document, 'pointerup', 20, 5);
  });

  it('prevents the default of a repeated Space', () => {
    const { card } = setup();
    const event = new KeyboardEvent('keydown', {
      key: ' ',
      repeat: true,
      bubbles: true,
      cancelable: true,
    });
    card('a').dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  it('focusCard focuses a card after the next render', async () => {
    const { fixture, card } = setup();
    const board = fixture.debugElement.query(By.directive(JigBoard)).componentInstance as JigBoard;
    board.focusCard('c');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(document.activeElement).toBe(card('c'));
    board.focusCard('missing');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(document.activeElement).toBe(card('c'));
  });

  describe('keyboard column move', () => {
    // signal-translate echoes the flat key back until translations are loaded.
    beforeEach(async () => {
      const i18n = TestBed.inject(I18n);
      await vi.waitFor(() =>
        expect(i18n.translations._unsafe['board_columnMove']()).not.toBe('board_columnMove')
      );
    });

    function movable() {
      const ctx = setup();
      ctx.host.columnsMovable.set(true);
      ctx.fixture.detectChanges();
      const handle = (id: string) =>
        ctx.root.querySelector<HTMLElement>(`[data-column-handle="${id}"]`)!;
      const live = () => ctx.root.querySelector('[aria-live]')!.textContent!.trim();
      return { ...ctx, handle, live };
    }

    it('shows a labelled handle only while columnsMovable and not readonly', () => {
      const ctx = setup();
      expect(ctx.root.querySelector('[data-column-handle]')).toBeNull();
      ctx.host.columnsMovable.set(true);
      ctx.fixture.detectChanges();
      const handle = ctx.root.querySelector<HTMLElement>('[data-column-handle="doing"]')!;
      expect(handle.tagName).toBe('BUTTON');
      expect(handle.getAttribute('aria-label')).toBe('Move column Doing');
      expect(handle.getAttribute('aria-describedby')).toBeTruthy();
      ctx.host.readonly.set(true);
      ctx.fixture.detectChanges();
      expect(ctx.root.querySelector('[data-column-handle]')).toBeNull();
    });

    it('Space grabs, ArrowLeft previews, Enter emits once and announces each step', () => {
      const { host, handle, column, press, live } = movable();
      handle('doing').focus();
      press(handle('doing'), ' ');
      expect(column('doing').hasAttribute('data-grabbed')).toBe(true);
      expect(handle('doing').getAttribute('aria-pressed')).toBe('true');
      expect(live()).toContain('position 2 of 3');
      press(handle('doing'), 'ArrowLeft');
      expect(live()).toContain('position 1 of 3');
      press(handle('doing'), 'ArrowLeft');
      expect(live()).toContain('position 1 of 3');
      press(handle('doing'), 'Enter');
      expect(host.columnMoves).toEqual([{ column: COLUMNS[1], index: 0 }]);
      expect(column('doing').hasAttribute('data-grabbed')).toBe(false);
    });

    it('End moves to the last place and Home to the first', () => {
      const { host, handle, press } = movable();
      handle('todo').focus();
      press(handle('todo'), ' ');
      press(handle('todo'), 'End');
      press(handle('todo'), ' ');
      expect(host.columnMoves).toEqual([{ column: COLUMNS[0], index: 2 }]);
    });

    it('a drop at the same place, Escape and focus loss emit nothing', () => {
      const { host, handle, column, press, live, fixture } = movable();
      handle('doing').focus();
      press(handle('doing'), ' ');
      press(handle('doing'), 'Enter');
      press(handle('doing'), ' ');
      press(handle('doing'), 'ArrowRight');
      press(handle('doing'), 'Escape');
      expect(live()).toBe('Move of column Doing cancelled.');
      press(handle('doing'), ' ');
      press(handle('doing'), 'ArrowRight');
      handle('doing').dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
      fixture.detectChanges();
      expect(host.columnMoves).toEqual([]);
      expect(column('doing').hasAttribute('data-grabbed')).toBe(false);
    });

    it('cards ignore keys while a column is picked up', () => {
      const { host, handle, card, press } = movable();
      handle('todo').focus();
      press(handle('todo'), ' ');
      press(card('a'), ' ');
      expect(card('a').hasAttribute('data-grabbed')).toBe(false);
      expect(host.moves).toEqual([]);
    });

    it('refocuses the handle after the move is applied', async () => {
      const { host, handle, press, fixture } = movable();
      handle('done').focus();
      press(handle('done'), ' ');
      press(handle('done'), 'Home');
      press(handle('done'), 'Enter');
      host.columns.set(applyBoardColumnMove(host.columns(), host.columnMoves[0]!));
      fixture.detectChanges();
      await fixture.whenStable();
      expect(document.activeElement).toBe(handle('done'));
    });

    it('a pointer drag may start on the handle', () => {
      const ctx = movable();
      rect(ctx.column('todo'), 0, 100, 0);
      rect(ctx.column('done'), 0, 100, 200);
      pointer(ctx.handle('doing'), 'pointerdown', 150, 5);
      pointer(document, 'pointermove', 20, 5);
      ctx.fixture.detectChanges();
      pointer(document, 'pointerup', 20, 5);
      ctx.fixture.detectChanges();
      expect(ctx.host.columnMoves).toEqual([{ column: COLUMNS[1], index: 0 }]);
    });
  });

  describe('shown cap', () => {
    beforeEach(async () => {
      const i18n = TestBed.inject(I18n);
      await vi.waitFor(() =>
        expect(i18n.translations._unsafe['board_showMore']()).not.toBe('board_showMore')
      );
    });

    const DONE = Array.from({ length: 5 }, (_, i) => ({
      id: `x${i}`,
      columnId: 'done',
      title: `X${i}`,
    }));

    function capped(done: Partial<BoardColumn> = { shown: 2 }) {
      const ctx = setup();
      ctx.host.columns.set([COLUMNS[0]!, COLUMNS[1]!, { ...COLUMNS[2]!, ...done }]);
      ctx.host.cards.set([...CARDS, ...DONE]);
      ctx.fixture.detectChanges();
      const shownIds = () =>
        Array.from(ctx.column('done').querySelectorAll<HTMLElement>('[data-card-id]')).map(
          el => el.dataset['cardId']
        );
      const button = () => ctx.column('done').querySelector<HTMLButtonElement>('[data-show-more]');
      return { ...ctx, shownIds, button };
    }

    it('unset shown renders every card and no button', () => {
      const { shownIds, button } = capped({});
      expect(shownIds()).toEqual(['x0', 'x1', 'x2', 'x3', 'x4']);
      expect(button()).toBeNull();
    });

    it('caps the cards, keeps the full count and labels the hidden ones', () => {
      const { shownIds, button, column } = capped();
      expect(shownIds()).toEqual(['x0', 'x1']);
      expect(button()?.tagName).toBe('BUTTON');
      expect(button()?.textContent?.trim()).toBe('Show 3 more');
      expect(column('done').firstElementChild?.textContent).toMatch(/Done\s+5/);
    });

    it('showMoreLabel overrides the translation', () => {
      const { fixture, host, button } = capped();
      host.showMoreLabel.set(hidden => `${hidden} hidden`);
      fixture.detectChanges();
      expect(button()?.textContent?.trim()).toBe('3 hidden');
    });

    it('show more reveals showMoreStep cards, then all and moves focus', async () => {
      const { fixture, shownIds, button, card } = capped({ shown: 2, showMoreStep: 2 });
      button()!.focus();
      button()!.click();
      fixture.detectChanges();
      expect(shownIds()).toEqual(['x0', 'x1', 'x2', 'x3']);
      expect(document.activeElement).toBe(button());
      button()!.click();
      await fixture.whenStable();
      expect(shownIds()).toEqual(['x0', 'x1', 'x2', 'x3', 'x4']);
      expect(button()).toBeNull();
      expect(document.activeElement).toBe(card('x4'));
    });

    it('keeps the shown count when the cards change and resets when shown changes', () => {
      const { fixture, host, shownIds, button } = capped();
      button()!.click();
      fixture.detectChanges();
      expect(shownIds()).toEqual(['x0', 'x1', 'x2', 'x3']);
      host.cards.set([...host.cards()]);
      fixture.detectChanges();
      expect(shownIds()).toEqual(['x0', 'x1', 'x2', 'x3']);
      host.columns.set([COLUMNS[0]!, COLUMNS[1]!, { ...COLUMNS[2]!, shown: 1 }]);
      fixture.detectChanges();
      expect(shownIds()).toEqual(['x0']);
    });

    it('a pointer drop below the shown cards gets the index before the hidden ones', () => {
      const ctx = capped();
      rect(ctx.card('x0'), 0, 20);
      rect(ctx.card('x1'), 20, 20);
      drag(ctx, 'a', 'done', 100);
      expect(ctx.host.moves).toEqual([{ card: CARDS[0], toColumnId: 'done', index: 2 }]);
      expect(ctx.column('done').querySelector('[data-drop-indicator]')).toBeNull();
    });

    it('shows the drop indicator after the last shown card', () => {
      const ctx = capped();
      rect(ctx.card('x0'), 0, 20);
      rect(ctx.card('x1'), 20, 20);
      document.elementFromPoint = () => ctx.column('done');
      pointer(ctx.card('a'), 'pointerdown', 0, 0);
      pointer(document, 'pointermove', 20, 100);
      ctx.fixture.detectChanges();
      const body = ctx.column('done').querySelector('[data-column-body]')!;
      expect(body.lastElementChild?.hasAttribute('data-drop-indicator')).toBe(true);
      pointer(document, 'pointerup', 20, 100);
    });

    it('keyboard moves stop after the shown cards and the dropped card stays shown', () => {
      const { fixture, host, card, press, shownIds } = capped();
      card('d').focus();
      press(card('d'), ' ');
      press(card('d'), 'ArrowRight');
      press(card('d'), 'ArrowRight');
      for (let i = 0; i < 5; i++) press(card('d'), 'ArrowDown');
      press(card('d'), 'Enter');
      expect(host.moves).toEqual([{ card: CARDS[3], toColumnId: 'done', index: 2 }]);
      host.cards.set(applyBoardMove(host.cards(), host.moves[0]!));
      fixture.detectChanges();
      expect(shownIds()).toEqual(['x0', 'x1', 'd']);
    });
  });
});
