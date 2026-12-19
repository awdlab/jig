import { type Locator, expect } from '@playwright/test';
import { boardControlTemplate } from '@awdlab/jig/themes/templates/board';
import { themeClasses } from '../utils/theme.js';
import { JigHarness } from '../harness.js';

export type JigBoardArrowKey = 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight';

export class JigBoardHarness extends JigHarness {
  public readonly classes = themeClasses(boardControlTemplate);

  public readonly columns: Locator;
  public readonly cards: Locator;
  public readonly dropIndicator: Locator;
  public readonly ghost: Locator;
  public readonly addColumnButton: Locator;

  constructor(locator: Locator) {
    super(locator);
    this.columns = this.locator.locator('> [data-column-id]');
    this.cards = this.locator.locator('[data-card-id]');
    this.dropIndicator = this.locator.locator('[data-drop-indicator]');
    this.ghost = this.locator.locator(this.classes['ghost']);
    this.addColumnButton = this.locator.locator('[data-add-column]');
  }

  public getColumnByIndex(index: number): JigBoardColumnHarness {
    return new JigBoardColumnHarness(this, index);
  }

  public getCardByIndex(column: number, index: number): JigBoardCardHarness {
    return this.getColumnByIndex(column).getCardByIndex(index);
  }

  public expectColumnCount(count: number) {
    return expect(this.columns).toHaveCount(count);
  }

  public override expectReadonly(readonly = true) {
    return readonly
      ? expect(this.locator).toHaveAttribute('data-readonly', '')
      : expect(this.locator).not.toHaveAttribute('data-readonly');
  }

  /** Asserts the card titles of every column, in order. */
  public async expectBoard(titles: readonly (readonly string[])[]) {
    await this.expectColumnCount(titles.length);
    for (const [i, expected] of titles.entries()) {
      await this.getColumnByIndex(i).expectCardTexts(expected);
    }
  }

  /**
   * Drags a card with the mouse and drops it at `toIndex` of the target column,
   * where the index counts the column's other cards (the moved card excluded).
   * It waits for the drop indicator before releasing, unless `expectIndicator` is false (a board that cannot move).
   */
  public async dragCard(
    fromColumn: number,
    fromIndex: number,
    toColumn: number,
    toIndex: number,
    options?: { expectIndicator?: boolean }
  ) {
    const card = this.getCardByIndex(fromColumn, fromIndex);
    const cardBox = await card.locator.boundingBox();
    if (!cardBox) throw new Error('Card is not visible');
    const sourceId = await card.locator.getAttribute('data-card-id');

    const target = this.getColumnByIndex(toColumn);
    const others = target.locator.locator(`[data-card-id]:not([data-card-id="${sourceId}"])`);
    const count = await others.count();
    const bodyBox = await target.body.boundingBox();
    if (!bodyBox) throw new Error('Target column is not visible');
    let y = bodyBox.y + 8;
    if (count > 0) {
      const box = await others.nth(Math.min(toIndex, count - 1)).boundingBox();
      if (!box) throw new Error('Target card is not visible');
      // The upper edge lands before the card, the lower edge after the last one.
      y = toIndex < count ? box.y + 2 : box.y + box.height - 2;
    }
    const x = bodyBox.x + bodyBox.width / 2;

    const mouse = this.page.mouse;
    await mouse.move(cardBox.x + cardBox.width / 2, cardBox.y + cardBox.height / 2);
    await mouse.down();
    await mouse.move(cardBox.x + cardBox.width / 2 + 10, cardBox.y + cardBox.height / 2 + 10);
    await mouse.move(x, y, { steps: 10 });
    if (options?.expectIndicator !== false) await expect(this.dropIndicator).toHaveCount(1);
    await mouse.up();
  }

  /**
   * Drags a column header with the mouse and drops it at `toIndex`,
   * where the index counts the other columns (the moved column excluded).
   */
  public async dragColumn(fromIndex: number, toIndex: number) {
    const header = this.getColumnByIndex(fromIndex).header;
    const headerBox = await header.boundingBox();
    if (!headerBox) throw new Error('Column header is not visible');
    const sourceId = await this.columns.nth(fromIndex).getAttribute('data-column-id');

    const others = this.locator.locator(`> [data-column-id]:not([data-column-id="${sourceId}"])`);
    const count = await others.count();
    const box = await others.nth(Math.min(toIndex, count - 1)).boundingBox();
    if (!box) throw new Error('Target column is not visible');
    // The left edge lands before the column, the right edge after the last one.
    const x = toIndex < count ? box.x + 4 : box.x + box.width - 4;

    const mouse = this.page.mouse;
    const startX = headerBox.x + headerBox.width / 2;
    const startY = headerBox.y + headerBox.height / 2;
    await mouse.move(startX, startY);
    await mouse.down();
    await mouse.move(startX + 10, startY + 10);
    await mouse.move(x, startY, { steps: 10 });
    await expect(this.dropIndicator).toHaveCount(1);
    await mouse.up();
  }

  /** Picks the card up with Space, applies each arrow key, then drops it with Enter. */
  public async keyboardMove(
    fromColumn: number,
    fromIndex: number,
    moves: readonly JigBoardArrowKey[]
  ) {
    const card = this.getCardByIndex(fromColumn, fromIndex);
    await card.focus();
    await card.press('Space');
    for (const move of moves) {
      await card.press(move);
    }
    await card.press('Enter');
  }

  /** Picks the column up with Space on its move handle, applies each key, then drops it with Enter. Needs `columnsMovable`. */
  public async keyboardMoveColumn(
    fromIndex: number,
    moves: readonly ('ArrowLeft' | 'ArrowRight' | 'Home' | 'End')[]
  ) {
    const handle = this.getColumnByIndex(fromIndex).handle;
    await handle.focus();
    await handle.press('Space');
    for (const move of moves) {
      await handle.press(move);
    }
    await handle.press('Enter');
  }
}

export class JigBoardColumnHarness extends JigHarness {
  public readonly classes = themeClasses(boardControlTemplate);

  public readonly header: Locator;
  /** The keyboard and pointer move handle, shown while `columnsMovable` is set. */
  public readonly handle: Locator;
  public readonly title: Locator;
  public readonly count: Locator;
  public readonly body: Locator;
  public readonly cards: Locator;
  public readonly addCardButton: Locator;
  /** The "Show more" button, shown while a column with `shown` hides cards. */
  public readonly showMoreButton: Locator;

  constructor(
    public board: JigBoardHarness,
    public index: number
  ) {
    super(board.columns.nth(index));
    this.header = this.locator.locator(this.classes['column-header']);
    this.handle = this.locator.locator('[data-column-handle]');
    this.title = this.locator.locator(this.classes['column-title']);
    this.count = this.locator.locator(this.classes['column-count']);
    this.body = this.locator.locator(this.classes['column-body']);
    this.cards = this.locator.locator('[data-card-id]');
    this.addCardButton = this.locator.locator('[data-add-card]');
    this.showMoreButton = this.locator.locator('[data-show-more]');
  }

  public getCardByIndex(index: number): JigBoardCardHarness {
    return new JigBoardCardHarness(this, index);
  }

  public expectTitle(expected: string) {
    return expect(this.title).toHaveText(expected);
  }

  public expectCount(expected: string) {
    return expect(this.count).toHaveText(expected);
  }

  public expectCardCount(count: number) {
    return expect(this.cards).toHaveCount(count);
  }

  public expectCardTexts(expected: readonly string[]) {
    return expect(this.cards).toHaveText(expected as string[]);
  }

  public expectOverLimit(overLimit = true) {
    return overLimit
      ? expect(this.locator).toHaveAttribute('data-over-limit', '')
      : expect(this.locator).not.toHaveAttribute('data-over-limit');
  }
}

export class JigBoardCardHarness extends JigHarness {
  constructor(
    public column: JigBoardColumnHarness,
    public index: number
  ) {
    super(column.cards.nth(index));
  }

  public expectGrabbed(grabbed = true) {
    return grabbed
      ? expect(this.locator).toHaveAttribute('data-grabbed', '')
      : expect(this.locator).not.toHaveAttribute('data-grabbed');
  }
}
