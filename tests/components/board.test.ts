import test, { expect, type Page } from '../helper/test';
import { expectOutput, loadComponent } from '../helper/load-component';
import { overflows, pressTab } from '../helper/tab';
import { expectScreenshot } from '../helper/screenshot';
import { expectNoA11yViolations } from '../helper/axe';
import type { InputsType } from '../../apps/test-wrapper/src/app/window.js';
import { JigBoardHarness } from '@awdlab/jig-playwright';

const COLUMNS = [
  { id: 'todo', title: 'To do' },
  { id: 'doing', title: 'Doing', limit: 2 },
  { id: 'done', title: 'Done' },
];

const CARDS = [
  { id: 'a', columnId: 'todo', title: 'Write spec' },
  { id: 'b', columnId: 'todo', title: 'Design API' },
  { id: 'c', columnId: 'doing', title: 'Build control' },
  { id: 'd', columnId: 'doing', title: 'Add themes' },
  { id: 'e', columnId: 'doing', title: 'Write tests' },
  { id: 'f', columnId: 'done', title: 'Set up repo' },
];

async function prepareTest(page: Page, inputs: InputsType = {}) {
  const handle = await loadComponent(
    page,
    {
      template: `
      <div style="width: 960px; padding: 8px">
        <jig-board style="height: 24rem" [columns]="inputs().columns" [cards]="inputs().cards"
          [readonly]="inputs().readonly" [columnsMovable]="inputs().columnsMovable" [showAddCard]="inputs().showAddCard"
          (cardMoved)="output('cardMoved', { cardId: $event.card.id, toColumnId: $event.toColumnId, index: $event.index })"
          (columnMoved)="output('columnMoved', { columnId: $event.column.id, index: $event.index })"
          (cardClicked)="output('cardClicked', $event.card.id)"
          (cardAddRequested)="output('cardAddRequested', $event.columnId)"
        />
      </div>
      `,
      imports: ['board'],
    },
    { inputs: { columns: COLUMNS, cards: CARDS, ...inputs } }
  );
  const board = new JigBoardHarness(page.locator('jig-board'));
  await board.expectColumnCount((inputs['columns'] ?? COLUMNS).length);
  return { handle, board };
}

test('renders columns, cards and counts', async ({ page }) => {
  const { board } = await prepareTest(page);

  await board.expectBoard([
    ['Write spec', 'Design API'],
    ['Build control', 'Add themes', 'Write tests'],
    ['Set up repo'],
  ]);
  await board.getColumnByIndex(0).expectTitle('To do');
  await board.getColumnByIndex(0).expectCount('2');
  await board.getColumnByIndex(1).expectCount('3 / 2');
  await board.getColumnByIndex(1).expectOverLimit();
  await board.getColumnByIndex(0).expectOverLimit(false);
});

test('drag card across columns emits cardMoved', async ({ page }) => {
  const { handle, board } = await prepareTest(page);

  await board.dragCard(0, 0, 1, 1);

  await expectOutput(handle, 'cardMoved', [{ cardId: 'a', toColumnId: 'doing', index: 1 }]);
  // The board never mutates its inputs, so the app applies the move.
  await board.expectBoard([
    ['Write spec', 'Design API'],
    ['Build control', 'Add themes', 'Write tests'],
    ['Set up repo'],
  ]);
});

test('drag card within a column and into an empty drop zone', async ({ page }) => {
  const { handle, board } = await prepareTest(page);

  await board.dragCard(1, 0, 1, 2);
  await expectOutput(handle, 'cardMoved', [{ cardId: 'c', toColumnId: 'doing', index: 2 }]);

  await board.dragCard(0, 1, 2, 0);
  await expectOutput(handle, 'cardMoved', [
    { cardId: 'c', toColumnId: 'doing', index: 2 },
    { cardId: 'b', toColumnId: 'done', index: 0 },
  ]);
});

test('drag shows ghost and drop indicator and emits nothing on cancel', async ({
  page,
}, testInfo) => {
  const { handle, board } = await prepareTest(page);
  const card = board.getCardByIndex(0, 0);
  const box = await card.locator.boundingBox();
  const target = await board.getCardByIndex(1, 1).locator.boundingBox();
  if (!box || !target) throw new Error('Cards are not visible');

  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(target.x + target.width / 2, target.y + 2, { steps: 10 });

  await expect(board.locator).toHaveAttribute('data-dragging', 'card');
  await expect(board.ghost).toBeVisible();
  await expect(board.dropIndicator).toHaveCount(1);
  await expect(board.getColumnByIndex(1).locator).toHaveAttribute('data-drop-target', '');
  await expectScreenshot(page, testInfo, 'dragging');

  await page.keyboard.press('Escape');
  await page.mouse.up();
  await expect(board.locator).not.toHaveAttribute('data-dragging');
  expect(await handle.getOutputLog()).not.toHaveProperty('cardMoved');
});

test('keyboard move', async ({ page }) => {
  const { handle, board } = await prepareTest(page);
  const card = board.getCardByIndex(0, 0);

  await card.focus();
  await card.press('Space');
  await card.expectGrabbed();
  await expect(board.dropIndicator).toHaveCount(1);

  await card.press('ArrowRight');
  await card.press('ArrowDown');
  await expect(board.getColumnByIndex(1).locator).toHaveAttribute('data-drop-target', '');
  expect(await handle.getOutputLog()).not.toHaveProperty('cardMoved');

  await card.press('Enter');
  await expectOutput(handle, 'cardMoved', [{ cardId: 'a', toColumnId: 'doing', index: 1 }]);
  await card.expectGrabbed(false);
  await expect(board.dropIndicator).toHaveCount(0);
});

test('keyboardMove helper and Escape cancel', async ({ page }) => {
  const { handle, board } = await prepareTest(page);

  await board.keyboardMove(2, 0, ['ArrowLeft', 'ArrowLeft']);
  await expectOutput(handle, 'cardMoved', [{ cardId: 'f', toColumnId: 'todo', index: 0 }]);

  const card = board.getCardByIndex(0, 1);
  await card.focus();
  await card.press('Space');
  await card.press('ArrowRight');
  await card.press('Escape');
  await card.expectGrabbed(false);
  await expect(board.dropIndicator).toHaveCount(0);
  expect((await handle.getOutputLog())['cardMoved']).toHaveLength(1);
});

test('Enter on a card emits cardClicked and a click does too', async ({ page }) => {
  const { handle, board } = await prepareTest(page);

  const card = board.getCardByIndex(0, 1);
  await card.focus();
  await card.press('Enter');
  await expectOutput(handle, 'cardClicked', ['b']);
  await card.expectGrabbed(false);

  await board.getCardByIndex(1, 0).click();
  await expectOutput(handle, 'cardClicked', ['b', 'c']);
  expect(await handle.getOutputLog()).not.toHaveProperty('cardMoved');
});

test('clicking a checkbox inside a custom card emits no cardClicked', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `
      <jig-board style="height: 24rem" [columns]="inputs().columns" [cards]="inputs().cards"
        (cardClicked)="output('cardClicked', $event.card.id)">
        <ng-template #card let-card>
          <jig-checkbox [label]="'Done: ' + card.title" />
        </ng-template>
      </jig-board>
      `,
      imports: ['board', 'checkbox'],
    },
    { inputs: { columns: COLUMNS, cards: CARDS } }
  );
  await page.getByRole('checkbox', { name: 'Done: Write spec' }).click();
  await page.getByRole('checkbox', { name: 'Done: Design API' }).focus();
  await page.keyboard.press('Space');
  expect(await handle.getOutputLog()).not.toHaveProperty('cardClicked');
  const card = new JigBoardHarness(page.locator('jig-board')).getCardByIndex(0, 0).locator;
  const box = await card.boundingBox();
  if (!box) throw new Error('Card is not visible');
  await card.click({ position: { x: box.width - 8, y: box.height / 2 } });
  await expectOutput(handle, 'cardClicked', ['a']);
});

test('readonly', async ({ page }) => {
  const { handle, board } = await prepareTest(page, { readonly: true, showAddCard: true });

  await board.expectReadonly();
  await expect(board.locator.locator('[data-add-card]')).toHaveCount(0);

  await board.dragCard(0, 0, 1, 0, { expectIndicator: false });
  const card = board.getCardByIndex(0, 0);
  await card.focus();
  await card.press('Space');
  await card.expectGrabbed(false);
  expect(await handle.getOutputLog()).not.toHaveProperty('cardMoved');

  await card.press('Enter');
  await expectOutput(handle, 'cardClicked', ['a']);
});

test('columnsMovable: dragging a header emits columnMoved', async ({ page }) => {
  const { handle, board } = await prepareTest(page, { columnsMovable: true });

  await board.dragColumn(0, 2);
  await expectOutput(handle, 'columnMoved', [{ columnId: 'todo', index: 2 }]);

  await board.dragColumn(2, 0);
  await expectOutput(handle, 'columnMoved', [
    { columnId: 'todo', index: 2 },
    { columnId: 'done', index: 0 },
  ]);
});

test('columnsMovable: the move handle reorders columns by keyboard', async ({ page }) => {
  const { handle, board } = await prepareTest(page, { columnsMovable: true });

  await expect(board.getColumnByIndex(0).handle).toHaveAccessibleName('Move column To do');
  await board.keyboardMoveColumn(0, ['ArrowRight']);
  await expectOutput(handle, 'columnMoved', [{ columnId: 'todo', index: 1 }]);

  const last = board.getColumnByIndex(2).handle;
  await last.focus();
  await last.press('Space');
  await expect(board.columns.nth(2)).toHaveAttribute('data-grabbed', '');
  await last.press('Home');
  await last.press('Escape');
  await expect(board.columns.nth(2)).not.toHaveAttribute('data-grabbed');
  await expectOutput(handle, 'columnMoved', [{ columnId: 'todo', index: 1 }]);
});

test('accessibility (axe) with movable columns', async ({ page }) => {
  await prepareTest(page, { columnsMovable: true });
  await expectNoA11yViolations(page);
});

test('without columnsMovable a header drag emits nothing', async ({ page }) => {
  const { handle, board } = await prepareTest(page);
  const from = await board.getColumnByIndex(0).header.boundingBox();
  const to = await board.getColumnByIndex(2).header.boundingBox();
  if (!from || !to) throw new Error('Headers are not visible');

  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 10 });
  await expect(board.locator).not.toHaveAttribute('data-dragging');
  await expect(board.dropIndicator).toHaveCount(0);
  await page.mouse.up();

  expect(await handle.getOutputLog()).not.toHaveProperty('columnMoved');
});

test('add card button emits cardAddRequested', async ({ page }) => {
  const { handle, board } = await prepareTest(page, { showAddCard: true });

  await board.getColumnByIndex(2).addCardButton.click();
  await expectOutput(handle, 'cardAddRequested', ['done']);
});

test('column body scrolls vertically and the host horizontally', async ({ page }) => {
  const cards = Array.from({ length: 20 }, (_, i) => ({
    id: `x${i}`,
    columnId: 'todo',
    title: `Card ${i}`,
  }));
  const { board } = await prepareTest(page, { cards });

  const body = board.getColumnByIndex(0).body;
  expect(await body.evaluate(el => el.scrollHeight > el.clientHeight)).toBe(true);
  expect(await body.evaluate(el => getComputedStyle(el).overflowY)).toBe('auto');
  expect(await board.locator.evaluate(el => getComputedStyle(el).overflowX)).toBe('auto');
});

test('wheel over a card scrolls the board sideways', async ({ page }) => {
  const columns = [...COLUMNS, { id: 'review', title: 'Review' }, { id: 'later', title: 'Later' }];
  const { board } = await prepareTest(page, { columns });
  expect(await board.locator.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);

  await board.getCardByIndex(0, 0).locator.hover();
  await page.mouse.wheel(200, 0);

  await expect.poll(() => board.locator.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
});

test('a column with shown hides cards behind a show more button', async ({ page }) => {
  const columns = [COLUMNS[0], { ...COLUMNS[1], shown: 1, showMoreStep: 1 }, COLUMNS[2]];
  const { board } = await prepareTest(page, { columns });
  const column = board.getColumnByIndex(1);

  await expect(column.cards).toHaveCount(1);
  await column.expectCount('3 / 2');
  await expect(column.showMoreButton).toHaveText('Show more');
  await expectNoA11yViolations(page);

  await column.showMoreButton.click();
  await expect(column.cards).toHaveCount(2);
  await expect(column.showMoreButton).toBeFocused();
  await column.showMoreButton.click();
  await expect(column.cards).toHaveCount(3);
  await expect(column.showMoreButton).toHaveCount(0);
  await expect(column.cards.nth(2)).toBeFocused();
});

test('accessibility (axe)', async ({ page }) => {
  await prepareTest(page, { showAddCard: true });
  await expectNoA11yViolations(page);
});

for (const scheme of ['light', 'dark'] as const) {
  test(`nova ${scheme} screenshot`, async ({ page }, testInfo) => {
    await page.emulateMedia({ colorScheme: scheme });
    const { board } = await prepareTest(page, { showAddCard: true });
    if (scheme === 'dark') {
      await page.evaluate(() => document.documentElement.classList.add('dark'));
    }
    const card = board.getCardByIndex(0, 0);
    await card.focus();
    await card.press('Space');
    await card.press('ArrowRight');
    await page.mouse.move(0, 0);
    await expectScreenshot(page.locator('jig-board'), testInfo, 'grabbed');
  });
}

test('overflowing board and columns add no tab stops of their own', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `
        <button id="before">Before</button>
        <div style="width: 400px">
          <jig-board style="height: 12rem" [columns]="inputs().columns" [cards]="inputs().cards" />
        </div>
      `,
      imports: ['board'],
    },
    {
      inputs: {
        columns: COLUMNS,
        cards: Array.from({ length: 10 }, (_, i) => ({
          id: `card-${i}`,
          columnId: 'todo',
          title: `Card ${i}`,
        })),
      },
    }
  );
  const board = new JigBoardHarness(page.locator('jig-board'));
  await expect.poll(() => board.locator.evaluate(overflows)).toBe(true);
  await expect.poll(() => board.getColumnByIndex(0).body.evaluate(overflows)).toBe(true);

  await page.locator('#before').focus();
  await pressTab(page);
  await expect(board.getCardByIndex(0, 0).locator).toBeFocused();

  await test.step('a board without focusable content keeps the native stop', async () => {
    await expect(board.locator).toHaveAttribute('tabindex', '-1');
    await handle.setInputs({ columns: COLUMNS, cards: [] });
    await expect(board.locator).not.toHaveAttribute('tabindex');
  });
});

/** Picks up the first card of the first column and holds it at the given point. */
async function holdFirstCard(page: Page, board: JigBoardHarness, x: number, y: number) {
  const box = await board.getCardByIndex(0, 0).locator.boundingBox();
  if (!box) throw new Error('Card is not visible');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(x, y, { steps: 5 });
  await expect(board.locator).toHaveAttribute('data-dragging', 'card');
}

test('a card dropped beside the last column lands in it, one dropped off the board does not move', async ({
  page,
}) => {
  const { handle, board } = await prepareTest(page);
  const box = (await board.locator.boundingBox())!;
  const last = (await board.columns.nth(2).boundingBox())!;
  const right = box.x + box.width;
  expect(right - (last.x + last.width)).toBeGreaterThan(20);

  await holdFirstCard(page, board, right - 5, box.y + 60);
  await expect(board.columns.nth(2)).toHaveAttribute('data-drop-target', '');
  await page.mouse.move(right + 20, box.y + 300);
  await expect(board.columns.nth(2)).toHaveAttribute('data-drop-target', '');
  await page.mouse.up();
  await expectOutput(handle, 'cardMoved', [{ cardId: 'a', toColumnId: 'done', index: 1 }]);

  for (const [x, y] of [
    [right - 5, box.y + box.height + 40],
    [right + 100, box.y + 60],
  ] as const) {
    await holdFirstCard(page, board, x, y);
    await expect(board.dropIndicator).toHaveCount(0);
    await page.mouse.up();
  }
  expect((await handle.getOutputLog())['cardMoved']).toHaveLength(1);
});

test('a card held at the screen edge scrolls the page after the column', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `
        <jig-board [style.height]="inputs().height" [columns]="inputs().columns" [cards]="inputs().cards" />
        <div style="height: 1000px"></div>
      `,
      imports: ['board'],
    },
    {
      inputs: {
        height: 'auto',
        columns: COLUMNS,
        cards: Array.from({ length: 40 }, (_, i) => ({
          id: `card-${i}`,
          columnId: 'todo',
          title: `Card ${i}`,
        })),
      },
    }
  );
  const board = new JigBoardHarness(page.locator('jig-board'));
  await expect(board.cards).toHaveCount(40);
  const scrollY = () => page.evaluate(() => window.scrollY);
  const { height } = page.viewportSize()!;

  await holdFirstCard(page, board, 100, height - 5);
  await expect.poll(scrollY).toBeGreaterThan(200);
  await page.mouse.move(100, 5);
  await expect.poll(scrollY).toBe(0);
  await page.mouse.up();

  await handle.setInputs({ height: `${height}px` });
  const body = board.getColumnByIndex(0).body;
  await expect.poll(() => body.evaluate(overflows)).toBe(true);
  await holdFirstCard(page, board, 100, height - 20);
  await expect.poll(() => body.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
  expect(await scrollY()).toBe(0);
  await body.evaluate(el => el.scrollTo(0, el.scrollHeight - el.clientHeight - 30));
  await expect.poll(scrollY).toBeGreaterThan(0);
  expect(await body.evaluate(el => el.scrollHeight - el.clientHeight - el.scrollTop)).toBeLessThan(
    2
  );
  await page.mouse.up();
});

test('a locked page does not scroll under a dragged card', async ({ page }) => {
  await prepareTest(page);
  await page.addStyleTag({
    content:
      'html { overflow: hidden } body::after { content: ""; display: block; height: 3000px }',
  });
  const board = new JigBoardHarness(page.locator('jig-board'));
  await holdFirstCard(page, board, 100, page.viewportSize()!.height - 5);
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await page.mouse.up();
});

test('cards describe what Enter and Space do, readonly cards only Enter', async ({ page }) => {
  const { handle, board } = await prepareTest(page);
  const card = board.getCardByIndex(0, 0).locator;

  await expect(card).toHaveAccessibleDescription(/^Press Enter to open the card.* Press Space/);
  await handle.setInputs({ readonly: true });
  await expect(card).toHaveAccessibleDescription(
    'Press Enter to open the card, if it can be opened.'
  );
});

test('showAddColumn renders a button that emits columnAddRequested', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `<jig-board [showAddColumn]="true" [columns]="[]" [cards]="[]" (columnAddRequested)="output('add', true)" />`,
      imports: ['board'],
    },
    {}
  );
  await new JigBoardHarness(page.locator('jig-board')).addColumnButton.click();
  await expectOutput(handle, 'add', [true]);
});
