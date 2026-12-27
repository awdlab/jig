import test, { expect, type Page } from '../helper/test';
import { JigCommandHarness } from '@awdlab/jig-playwright';

import { expectNoA11yViolations } from '../helper/axe';
import { evalValue, loadComponent } from '../helper/load-component';
import { useRtl } from '../helper/direction';
import { expectScreenshot } from '../helper/screenshot';

const TEMPLATE = `
  <jig-command
    [items]="inputs().items"
    [open]="inputs().open"
    (openChange)="output('open', $event)"
    (commandSelected)="output('selected', $event.id)"
  />
`;

// `IconType` is an Iconify data object, not a name string. Same minimal stub
// `tests/components/icon.test.ts` uses.
const ICONIFY = { body: '<path d="M0 0h24v24H0z" />', width: 24, height: 24 };

const ITEMS = [
  {
    id: 'navigation',
    label: 'Navigation',
    children: [
      { id: 'home', label: 'Home', icon: ICONIFY },
      { id: 'inbox', label: 'Inbox', icon: ICONIFY },
    ],
  },
  {
    id: 'actions',
    label: 'Actions',
    children: [
      // `alt` behaves the same on every platform, unlike `mod`
      { id: 'new-file', label: 'New File', shortcut: 'alt+n' },
      { id: 'copy', label: 'Copy', disabled: true },
    ],
  },
];

async function loadCommand(page: Page, open = true) {
  const handle = await loadComponent(
    page,
    { template: TEMPLATE, imports: ['command'] },
    { inputs: { items: ITEMS, open } }
  );
  return { handle, command: new JigCommandHarness(page.locator('jig-command')) };
}

test('opens as a chromeless modal dialog holding a search field and a grouped list', async ({
  page,
}) => {
  const { command } = await loadCommand(page);

  await command.expectOpened();
  await command.dialog.expectModal();
  await expect(command.dialog.header).toHaveCount(0);
  await expect(command.dialog.wrapper.locator('button')).toHaveCount(0);
  await command.expectItemCount(4);
  await expect(command.listBox.group).toHaveCount(2);
  await expect(command.getItemByLabel('Home')).toBeVisible();
});

test('focuses the search field on open and filters as you type', async ({ page }) => {
  const { command } = await loadCommand(page);

  await expect(command.search.locator).toBeFocused();

  await command.filter('inb');
  await command.expectItemCount(1);
  await command.expectItemLabels(['Inbox']);
  await expect(command.listBox.group).toHaveCount(1);

  await command.search.fill('zzz');
  await command.expectItemCount(0);
  await command.expectEmpty();
});

test('ArrowDown plus Enter activates the highlighted item, emits it and closes', async ({
  page,
}) => {
  const { handle, command } = await loadCommand(page);
  const input = command.search;

  await expect(input.locator).toHaveAttribute('aria-activedescendant', /_option_home$/);

  await input.press('ArrowDown');
  await input.press('Enter');

  const log = await handle.getOutputLog();
  expect(log['selected']).toEqual(['inbox']);
  expect(log['open']?.at(-1)).toBe(false);
  await command.expectOpened(false);
});

test('the first command is highlighted on opening, so Enter runs it straight away', async ({
  page,
}) => {
  const { handle, command } = await loadCommand(page);
  const input = command.search;

  await expect(input.locator).toHaveAttribute('aria-activedescendant', /_option_home$/);
  await input.press('Enter');

  const log = await handle.getOutputLog();
  expect(log['selected']).toEqual(['home']);
});

test('typing a space after highlighting an item types into the query, not activate it', async ({
  page,
}) => {
  const { handle, command } = await loadCommand(page);
  const input = command.search;

  await input.press('ArrowDown');
  await input.pressSequentially(' ho');

  await input.expectValue(' ho');
  await command.expectOpened();
  const log = await handle.getOutputLog();
  expect(log['selected']).toBeUndefined();
});

test('Enter runs the first match after filtering, never the item highlighted before it', async ({
  page,
}) => {
  const { handle, command } = await loadCommand(page);
  const input = command.search;

  await expect(input.locator).toHaveAttribute('aria-activedescendant', /_option_home$/);

  await input.fill('file');
  await command.expectItemCount(1);
  await expect(input.locator).toHaveAttribute('aria-activedescendant', /_option_new-file$/);
  await input.press('Enter');

  const log = await handle.getOutputLog();
  expect(log['selected']).toEqual(['new-file']);
});

test('clicking an item runs its callback', async ({ page }) => {
  await loadComponent(
    page,
    { template: TEMPLATE, imports: ['command'] },
    {
      inputs: {
        open: true,
        items: evalValue(`[
          { id: 'ping', label: 'Ping', callback: () => ((window).__jigPing = 'pong') },
        ]`),
      },
    }
  );

  await new JigCommandHarness(page.locator('jig-command')).clickItem('Ping');
  await expect.poll(() => page.evaluate(() => (window as any).__jigPing)).toBe('pong');
});

test('the filter text resets between openings', async ({ page }) => {
  const { handle, command } = await loadCommand(page);

  await command.search.fill('inb');
  await command.expectItemCount(1);

  await handle.setInputs({ items: ITEMS, open: false });
  await command.expectOpened(false);
  // JigDialog's deferred close would overwrite an immediate reopen.
  await page.waitForTimeout(50);

  await handle.setInputs({ items: ITEMS, open: true });
  await command.expectOpened();

  await command.search.expectValue('');
  await command.expectItemCount(4);
});

test('renders a keycap for a command that configured a shortcut', async ({ page }) => {
  const { command } = await loadCommand(page);

  const row = command.getItemByLabel('New File');
  await expect(row.locator('kbd')).toHaveText('⌥N');
  // the keycap is decorative, so it must not leak into the option's accessible name
  await expect(row).toHaveAccessibleName('New File');
  await expect(command.getItemByLabel('Home').locator('kbd')).toHaveCount(0);

  // the keycap trails the label at the row's end rather than sitting next to it
  const rowBox = (await row.boundingBox())!;
  const keycapBox = (await row.locator(command.classes['item-shortcut']).boundingBox())!;
  const labelBox = (await row.locator(command.classes['item-label']).boundingBox())!;
  expect(rowBox.x + rowBox.width - (keycapBox.x + keycapBox.width)).toBeLessThan(20);
  expect(keycapBox.x - (labelBox.x + labelBox.width)).toBeGreaterThan(100);
});

test('pressing a command shortcut runs it and closes the palette', async ({ page }) => {
  const { handle, command } = await loadCommand(page);
  await expect(command.search.locator).toBeFocused();

  await command.search.press('Alt+n');

  const log = await handle.getOutputLog();
  expect(log['selected']).toEqual(['new-file']);
  await command.expectOpened(false);
});

test('a command shortcut fires while the palette is closed', async ({ page }) => {
  const { handle, command } = await loadCommand(page, false);
  await expect(command.dialog.wrapper).toBeHidden();

  await page.keyboard.press('Alt+n');

  const log = await handle.getOutputLog();
  expect(log['selected']).toEqual(['new-file']);
  await expect(command.dialog.wrapper).toBeHidden();
});

test('the footer legend lists the keys that drive the palette', async ({ page }) => {
  const { command } = await loadCommand(page);
  const footer = command.dialog.footer;

  await expect(footer).toBeVisible();
  // the escape glyph is the kbd control's business, so only its presence is asserted here
  await expect(footer.locator('kbd')).toHaveText([/.+/, '↑', '↓', '↵']);
  await expect(footer).toContainText('Close');
  await expect(footer).toContainText('Select');
  await expect(footer).toContainText('Confirm');
});

test('the search field takes focus again on every opening', async ({ page }) => {
  const { handle, command } = await loadCommand(page);
  await expect(command.search.locator).toBeFocused();

  await handle.setInputs({ items: ITEMS, open: false });
  await command.expectOpened(false);
  // JigDialog's deferred close would overwrite an immediate reopen.
  await page.waitForTimeout(50);

  await handle.setInputs({ items: ITEMS, open: true });
  await command.expectOpened();

  await expect(command.search.locator).toBeFocused();
});

// Touch-scrolling the backdrop cancels the pointer instead of releasing it. The
// resizable directive must not read that as an ongoing user resize and bake
// position/size onto the dialog when the filter changes its height.
test('a cancelled pointer does not bake the dialog position on the next filter change', async ({
  page,
}) => {
  const { command } = await loadCommand(page);
  const dialog = command.dialog.wrapper;

  await dialog.dispatchEvent('pointerdown', { pointerType: 'touch' });
  await dialog.dispatchEvent('pointercancel', { pointerType: 'touch' });
  await command.search.fill('new');
  await command.expectItemCount(1);

  expect(
    await dialog.evaluate(el => [el.style.top, el.style.left, el.style.height, el.style.maxHeight])
  ).toEqual(['', '', '', '60vh']);
});

test('visual', async ({ page }, testInfo) => {
  const { command } = await loadCommand(page);
  await command.expectOpened();

  await test.step('opened', async () => {
    await expectScreenshot(page, testInfo, 'opened');
  });

  await test.step('filtered', async () => {
    await command.search.fill('new');
    await command.expectItemCount(1);
    await expectScreenshot(page, testInfo, 'filtered');
  });

  await test.step('no results', async () => {
    await command.search.fill('zzz');
    await command.expectEmpty();
    await expectScreenshot(page, testInfo, 'no-results');
  });
});

test('accessibility (axe)', async ({ page }) => {
  const { command } = await loadCommand(page);
  await command.expectOpened();
  await expectNoA11yViolations(page);
});

test('rtl', async ({ page }, testInfo) => {
  await useRtl(page);
  await loadCommand(page);
  await expectScreenshot(page, testInfo);
});

test('placeholder and filterText', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `
        <jig-command placeholder="Search actions" [items]="inputs().items" [open]="true"
          [filterText]="inputs().text" (filterTextChange)="output('text', $event)" />`,
      imports: ['command'],
    },
    { inputs: { items: ITEMS, text: '' } }
  );
  const command = new JigCommandHarness(page.locator('jig-command'));
  await expect(command.search.locator).toHaveAttribute('placeholder', 'Search actions');

  await command.filter('home');
  await expect.poll(async () => (await handle.getOutputLog())['text']?.at(-1)).toBe('home');
  await handle.setInputs({ text: 'inbox' });
  await command.expectItemLabels(['Inbox']);
});

for (const closeBy of ['none', 'any'] as const) {
  test(`Escape with closeBy=${closeBy}`, async ({ page }) => {
    await loadComponent(
      page,
      {
        template: `<jig-command [items]="inputs().items" [open]="true" closeBy="${closeBy}" />`,
        imports: ['command'],
      },
      { inputs: { items: ITEMS } }
    );
    const command = new JigCommandHarness(page.locator('jig-command'));
    await command.expectOpened();
    await page.keyboard.press('Escape');
    await command.expectOpened(closeBy === 'none');
  });
}
