import test, { expect, type Locator, type Page } from '../helper/test';
import { JigMenuHarness } from '@awdlab/jig-playwright';

import { loadComponent, evalValue } from '../helper/load-component';
import { useRtl } from '../helper/direction';
import { expectNoA11yViolations } from '../helper/axe';
import { expectScreenshot } from '../helper/screenshot';

const ITEMS = [
  { id: '1', label: 'Item 1' },
  { id: '2', label: 'Item 2' },
  { id: '3', label: 'Item 3' },
];

/** The outermost menu; submenus nest their own `jig-menu` inside it. */
function rootMenu(page: Page) {
  return new JigMenuHarness(page.locator('jig-menu').first());
}

const POPOVER_TEMPLATE = `
  <button #anchor (click)="menu.show()">Open Menu</button>
  <jig-menu
    #menu
    [popover]="true"
    [anchor]="anchor"
    [items]="inputs().items"
    (closed)="output('closed', true)"
  />
`;

test('inline menu renders role=menu with a menuitem per item', async ({ page }) => {
  await loadComponent(
    page,
    { template: `<jig-menu [items]="inputs().items" />`, imports: ['menu'] },
    { inputs: { items: ITEMS } }
  );

  const menu = rootMenu(page);
  await menu.expectOpened();
  await menu.expectItemCount(3);
  await expect(menu.getItemByIndex(0)).toHaveText(/Item 1/);
});

test('popover menu wires aria on the anchor and opens/closes', async ({ page }) => {
  await loadComponent(
    page,
    { template: POPOVER_TEMPLATE, imports: ['menu'] },
    { inputs: { items: ITEMS } }
  );

  const anchor = page.locator('button').first();
  await expect(anchor).toHaveAttribute('aria-haspopup', 'menu');
  await expect(anchor).toHaveAttribute('aria-expanded', 'false');
  await expect(anchor).toHaveAttribute('aria-controls', /.+/);

  // Content is lazy — the menu role only exists once opened.
  const menu = rootMenu(page);
  await menu.expectOpened(false);

  await anchor.click();
  await menu.expectOpened();
  await expect(anchor).toHaveAttribute('aria-expanded', 'true');

  await page.keyboard.press('Escape');
  await menu.expectOpened(false);
  await expect(anchor).toHaveAttribute('aria-expanded', 'false');
});

test('clicking a popover menu item runs its callback and closes the menu', async ({ page }) => {
  const handle = await loadComponent(
    page,
    { template: POPOVER_TEMPLATE, imports: ['menu'] },
    {
      inputs: {
        items: evalValue(
          "[{ id: '1', label: 'Item 1', callback: () => { (window.__calls ??= []).push('1'); } }, { id: '2', label: 'Item 2' }]"
        ),
      },
    }
  );

  const menu = rootMenu(page);
  await page.locator('button').first().click();
  await menu.expectOpened();

  await menu.getItemByLabel('Item 1').click();

  expect(await page.evaluate(() => (window as any).__calls ?? [])).toContain('1');
  await menu.expectOpened(false);
  expect(await handle.getOutputLog()).toEqual({ closed: [true] });
});

test('keyboard: arrows move focus, Enter activates, Escape closes', async ({ page }) => {
  await loadComponent(
    page,
    { template: POPOVER_TEMPLATE, imports: ['menu'] },
    {
      inputs: {
        items: evalValue(
          "[{ id: '1', label: 'Item 1', callback: () => { (window.__calls ??= []).push('1'); } }, { id: '2', label: 'Item 2' }, { id: '3', label: 'Item 3' }]"
        ),
      },
    }
  );

  const menu = rootMenu(page);
  await page.locator('button').first().click();
  // Wait for the menu's own autofocus; focusing by hand races its pending frame.
  await expect(menu.getItemByIndex(0)).toBeFocused();

  await page.keyboard.press('ArrowDown');
  await expect(menu.getItemByIndex(1)).toBeFocused();

  await page.keyboard.press('ArrowUp');
  await expect(menu.getItemByIndex(0)).toBeFocused();

  await page.keyboard.press('Enter');
  expect(await page.evaluate(() => (window as any).__calls ?? [])).toContain('1');
  await menu.expectOpened(false);
});

test('submenu: parent item advertises a submenu and opens it on click', async ({ page }) => {
  await loadComponent(
    page,
    { template: `<jig-menu class="block w-40" [items]="inputs().items" />`, imports: ['menu'] },
    {
      inputs: {
        items: [
          { id: '1', label: 'Item 1' },
          {
            id: '2',
            label: 'Parent',
            children: [
              { id: '2-1', label: 'Child 1' },
              { id: '2-2', label: 'Child 2' },
            ],
          },
        ],
      },
    }
  );

  const menu = rootMenu(page);
  const parent = menu.getItemByLabel('Parent');
  await expect(parent).toHaveAttribute('aria-haspopup', 'menu');
  await expect(parent).toHaveAttribute('aria-expanded', 'false');

  await parent.click();
  await expect(parent).toHaveAttribute('aria-expanded', 'true');
  await expect(menu.getItemByLabel('Child 1')).toBeVisible();
});

const NESTED_ITEMS = [
  { id: '1', label: 'Item 1' },
  {
    id: '2',
    label: 'Parent',
    children: [
      { id: '2-1', label: 'Child 1' },
      { id: '2-2', label: 'Nested', children: [{ id: '2-2-1', label: 'Grandchild' }] },
    ],
  },
];

test('popover menu opens submenus of every level on hover', async ({ page }) => {
  await loadComponent(
    page,
    { template: POPOVER_TEMPLATE, imports: ['menu'] },
    { inputs: { items: NESTED_ITEMS } }
  );

  const menu = rootMenu(page);
  await page.locator('button').first().click();
  await expect(menu.getItemByLabel('Item 1')).toBeFocused();

  await menu.getItemByLabel('Parent').hover();
  await expect(menu.getItemByLabel('Child 1')).toBeVisible();
  await menu.getItemByLabel('Nested').hover();
  await expect(menu.getItemByLabel('Grandchild')).toBeVisible();

  await menu.getItemByLabel('Item 1').hover();
  await expect(menu.getItemByLabel('Parent')).toHaveAttribute('aria-expanded', 'false');
});

for (const [name, template] of [
  ['an inline menu', '<jig-menu class="block w-40" [items]="inputs().items" />'],
  [
    'openSubmenuOnHover set to false',
    POPOVER_TEMPLATE.replace('#menu', '#menu [openSubmenuOnHover]="false"'),
  ],
] as const) {
  test(`submenus do not open on hover with ${name}`, async ({ page }) => {
    await loadComponent(page, { template, imports: ['menu'] }, { inputs: { items: NESTED_ITEMS } });

    const menu = rootMenu(page);
    if (template.includes('#anchor')) {
      await page.locator('button').first().click();
    }
    const parent = menu.getItemByLabel('Parent');
    await parent.hover();
    await page.waitForTimeout(150);
    await expect(parent).toHaveAttribute('aria-expanded', 'false');

    await parent.click();
    const nested = menu.getItemByLabel('Nested');
    await nested.hover();
    await page.waitForTimeout(150);
    await expect(nested).toHaveAttribute('aria-expanded', 'false');
  });
}

test('item callback that destroys the menu does not warn', async ({ page }) => {
  const logs: string[] = [];
  page.on('console', msg => logs.push(msg.text()));

  await loadComponent(
    page,
    {
      template: `
        @if (inputs().visible) {
          <button #anchor (click)="menu.show()">Open Menu</button>
          <jig-menu #menu [popover]="true" [anchor]="anchor" [items]="inputs().items" />
        }
      `,
      imports: ['menu'],
    },
    {
      inputs: {
        visible: true,
        // The callback drops the menu synchronously, as a "delete this row" action does.
        items: evalValue(`[{
          id: '1',
          label: 'Item 1',
          callback: () => {
            window.__jig_test_wrapper.inputs({ visible: false });
            const anchor = document.querySelector('button');
            window.ng.applyChanges(window.ng.getOwningComponent(anchor));
          },
        }]`),
      },
    }
  );

  const menu = rootMenu(page);
  await page.locator('button').first().click();
  await menu.getItemByLabel('Item 1').click();
  await menu.expectAttached(false);

  // Let the deferred allClosed frame run — the warning would land there.
  await page.waitForTimeout(150);
  expect(logs.filter(l => l.includes('NG0953'))).toEqual([]);
});

test('accessibility (axe)', async ({ page }) => {
  await loadComponent(
    page,
    { template: POPOVER_TEMPLATE, imports: ['menu'] },
    { inputs: { items: ITEMS } }
  );

  // The menu is a lazy popover — open it so the scan covers the opened content.
  await page.locator('button').first().click();
  await rootMenu(page).expectOpened();

  await expectNoA11yViolations(page);
});

const CHECKED_ITEMS = [
  { id: 'name', label: 'Name', type: 'radio', checked: true },
  { id: 'date', label: 'Date', type: 'radio', checked: false },
  { separator: true },
  { id: 'hidden', label: 'Hidden files', checked: true },
];

test('checked items expose their state and show a check mark', async ({ page }) => {
  await loadComponent(
    page,
    { template: `<jig-menu [items]="inputs().items" />`, imports: ['menu'] },
    { inputs: { items: CHECKED_ITEMS } }
  );

  const menu = rootMenu(page);
  const name = menu.getItemByLabel('Name');
  const date = menu.getItemByLabel('Date');
  await expect(name).toHaveRole('menuitemradio');
  await expect(name).toBeChecked();
  await expect(name.locator('jig-icon')).toBeVisible();
  await expect(date).not.toBeChecked();
  await expect(date.locator('jig-icon')).toBeHidden();
  await expect(menu.getItemByLabel('Hidden files')).toHaveRole('menuitemcheckbox');
  await expectNoA11yViolations(page);
});

test('visual', async ({ page }, testInfo) => {
  await loadComponent(
    page,
    { template: `<jig-menu class="page-center" [items]="inputs().items" />`, imports: ['menu'] },
    { inputs: { items: ITEMS } }
  );

  await rootMenu(page).expectOpened();
  await expectScreenshot(page, testInfo, 'inline');
});

test('rtl', async ({ page }, testInfo) => {
  await useRtl(page);
  await loadComponent(
    page,
    { template: `<jig-menu [items]="inputs().items" />`, imports: ['menu'] },
    { inputs: { items: ITEMS } }
  );
  await expectScreenshot(page, testInfo);
});

test('rtl keyboard: submenus open away from the parent along the inline axis', async ({ page }) => {
  await useRtl(page);
  await loadComponent(
    page,
    { template: `<jig-menu class="block w-40" [items]="inputs().items" />`, imports: ['menu'] },
    {
      inputs: {
        items: [
          { id: '1', label: 'Item 1' },
          {
            id: '2',
            label: 'Parent',
            children: [
              { id: '2-1', label: 'Child 1' },
              { id: '2-2', label: 'Child 2' },
            ],
          },
        ],
      },
    }
  );

  const menu = rootMenu(page);
  const parent = menu.getItemByLabel('Parent');
  const child = menu.getItemByLabel('Child 1');
  await parent.focus();
  await expect(parent).toHaveAttribute('aria-expanded', 'false');

  // Nesting runs along the inline axis, so in RTL ArrowLeft opens the submenu.
  await page.keyboard.press('ArrowLeft');
  await expect(parent).toHaveAttribute('aria-expanded', 'true');
  await expect(child).toBeVisible();

  // ArrowRight (back toward the parent) closes it again.
  await child.focus();
  await page.keyboard.press('ArrowRight');
  await expect(child).not.toBeVisible();
});

test('popover menu focuses its first item on open', async ({ page }) => {
  await loadComponent(
    page,
    { template: POPOVER_TEMPLATE, imports: ['menu'] },
    { inputs: { items: ITEMS } }
  );

  await page.locator('button').first().click();
  await expect(rootMenu(page).getItemByLabel('Item 1')).toBeFocused();
});

for (const [name, first] of [
  ['a separator', { separator: true }],
  ['disabled', { id: '0', label: 'Item 0', disabled: true }],
] as const) {
  test(`popover menu focuses its first enabled item when the first entry is ${name}`, async ({
    page,
  }) => {
    await loadComponent(
      page,
      { template: POPOVER_TEMPLATE, imports: ['menu'] },
      { inputs: { items: [first, ...ITEMS] } }
    );

    const menu = rootMenu(page);
    await page.locator('button').first().click();
    await expect(menu.getItemByLabel('Item 1')).toBeFocused();

    await page.keyboard.press('ArrowDown');
    await expect(menu.getItemByLabel('Item 2')).toBeFocused();
  });
}

const NESTED_POPOVER_TEMPLATE = `
  <button #anchor (click)="popover.show()">Baskets</button>
  <jig-popover #popover [anchor]="anchor">
    <p>Apples</p>
    <button #more (click)="menu.show()">More</button>
    <jig-menu #menu [popover]="true" [anchor]="more" [items]="inputs().items" />
  </jig-popover>
`;

for (const [name, keys] of [
  ['Escape', ['Escape']],
  ['Enter on an item', ['Enter']],
  ['Enter on a submenu item', ['ArrowUp', 'ArrowRight', 'Enter']],
] as const) {
  test(`menu inside a popover returns the focus to its button after ${name}`, async ({ page }) => {
    await loadComponent(
      page,
      { template: NESTED_POPOVER_TEMPLATE, imports: ['menu', 'popover'] },
      { inputs: { items: NESTED_ITEMS } }
    );
    await page.getByRole('button', { name: 'Baskets' }).click();
    const more = page.getByRole('button', { name: 'More' });
    await more.focus();
    await page.keyboard.press('Enter');

    const menu = rootMenu(page);
    await expect(menu.getItemByLabel('Item 1')).toBeFocused();
    for (const key of keys) {
      await page.keyboard.press(key);
      if (key === 'ArrowRight') {
        await expect(menu.getItemByLabel('Child 1')).toBeFocused();
      }
    }

    await menu.expectOpened(false);
    await expect(more).toBeFocused();
  });
}

test('menu inside a popover leaves the focus alone when it is dismissed with a click', async ({
  page,
}) => {
  await loadComponent(
    page,
    { template: NESTED_POPOVER_TEMPLATE, imports: ['menu', 'popover'] },
    { inputs: { items: ITEMS } }
  );
  await page.getByRole('button', { name: 'Baskets' }).click();
  const more = page.getByRole('button', { name: 'More' });
  await more.click();
  await expect(rootMenu(page).getItemByLabel('Item 1')).toBeFocused();

  await page.getByText('Apples').click();
  await rootMenu(page).expectOpened(false);
  await expect(more).not.toBeFocused();
});

const TOGGLE_TEMPLATE = `
  <button #anchor (click)="menu.toggle()">Toggle Menu</button>
  <jig-menu #menu [popover]="true" [anchor]="anchor" [items]="inputs().items" />
`;

test('toggle() from the trigger button opens, closes and reopens the menu', async ({ page }) => {
  await loadComponent(
    page,
    { template: TOGGLE_TEMPLATE, imports: ['menu'] },
    { inputs: { items: ITEMS } }
  );

  const anchor = page.locator('button').first();
  const menu = rootMenu(page);

  await anchor.click();
  await menu.expectOpened();
  await expect(anchor).toHaveAttribute('aria-expanded', 'true');

  await anchor.click();
  await menu.expectOpened(false);
  await expect(anchor).toHaveAttribute('aria-expanded', 'false');

  await anchor.click();
  await menu.expectOpened();
});

test('toggle() works from the keyboard', async ({ page }) => {
  await loadComponent(
    page,
    { template: TOGGLE_TEMPLATE, imports: ['menu'] },
    { inputs: { items: ITEMS } }
  );

  const anchor = page.locator('button').first();
  const menu = rootMenu(page);

  await anchor.focus();
  await page.keyboard.press('Enter');
  await menu.expectOpened();
  await expect(menu.getItemByLabel('Item 1')).toBeFocused();

  await page.keyboard.press('Escape');
  await menu.expectOpened(false);

  await anchor.focus();
  await page.keyboard.press('Space');
  await menu.expectOpened();
});

test('items use the font of the page and start-align wrapping labels', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: `<div style="width: 120px; font: 20px Georgia"><jig-menu [items]="inputs().items" /></div>`,
      imports: ['menu'],
    },
    { inputs: { items: [{ id: 1, label: 'Move to another family' }] } }
  );
  const item = new JigMenuHarness(page.locator('jig-menu')).getItemByIndex(0);
  await expect(item).toHaveCSS('font', /20px Georgia/);
  await expect(item).toHaveCSS('text-align', 'start');
});

test('autoAnchorAria overrides whether the anchor gets its aria attributes', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: `
        <button #first>Opted out</button>
        <jig-menu [popover]="true" [anchor]="first" [autoAnchorAria]="false" [items]="inputs().items" />
        <div #second role="button">Opted in</div>
        <jig-menu [popover]="true" [anchor]="second" [autoAnchorAria]="true" [items]="inputs().items" />`,
      imports: ['menu'],
    },
    { inputs: { items: ITEMS } }
  );
  await expect(page.getByText('Opted in')).toHaveAttribute('aria-haspopup', 'menu');
  await expect(page.getByText('Opted out')).not.toHaveAttribute('aria-haspopup');
});

/** Fires `contextmenu` directly, because WebKit does not reliably do so for a synthetic right-click. */
function requestContextMenu(
  target: Locator,
  init: { button: number; clientX?: number; clientY?: number }
) {
  return target.evaluate(
    (el, init) =>
      el.dispatchEvent(
        new PointerEvent('contextmenu', { bubbles: true, cancelable: true, ...init })
      ),
    init
  );
}

test('context menu opens at the pointer on right-click', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: `<div [jigContextMenu]="inputs().items" style="width: 400px; height: 300px">Area</div>`,
      imports: ['contextMenu'],
    },
    { inputs: { items: ITEMS } }
  );
  const area = (await page.getByText('Area').boundingBox())!;
  const pointer = { x: area.x + 200, y: area.y + 100 };
  await requestContextMenu(page.getByText('Area'), {
    button: 2,
    clientX: pointer.x,
    clientY: pointer.y,
  });

  const item = page.getByRole('menuitem', { name: 'Item 1' });
  await expect(item).toBeVisible();
  const menu = (await page.getByRole('menu').boundingBox())!;
  expect(Math.abs(menu.x - pointer.x)).toBeLessThan(16);
  expect(Math.abs(menu.y - pointer.y)).toBeLessThan(16);

  await item.click();
  await expect(item).toBeHidden();
});

test('context menu opens without a mouse button, as the menu key reports it', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: `<button [jigContextMenu]="inputs().items">Area</button>`,
      imports: ['contextMenu'],
    },
    { inputs: { items: ITEMS } }
  );
  const area = page.getByRole('button', { name: 'Area' });
  await area.focus();
  await requestContextMenu(area, { button: -1 });
  await expect(page.getByRole('menuitem', { name: 'Item 1' })).toBeVisible();
});

test('closing is emitted before closed', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `
        <button #anchor (click)="menu.show()">Open</button>
        <jig-menu #menu [popover]="true" [anchor]="anchor" [items]="inputs().items"
          (closing)="output('log', 'closing')" (closed)="output('log', 'closed')" />`,
      imports: ['menu'],
    },
    { inputs: { items: ITEMS } }
  );
  await page.getByRole('button').click();
  await expect(page.getByRole('menuitem').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect
    .poll(async () => (await handle.getOutputLog())['log'])
    .toEqual(['closing', 'closed']);
});
