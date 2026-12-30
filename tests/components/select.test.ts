import { JigSelectHarness } from '@awdlab/jig-playwright';
import test, { expect, type Page } from '../helper/test';

import { exampleData } from '../helper/data';
import { expectNoA11yViolations } from '../helper/axe';
import { loadComponent } from '../helper/load-component';
import { useRtl } from '../helper/direction';
import { expectScreenshot } from '../helper/screenshot';

import type { JigItem } from '@awdlab/jig/api';
import type { PopoverOptions } from '@awdlab/jig/popover';

test('editable: field padding belongs to the input', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: `
      <jig-input-field style="width: 300px;">
        <jig-select [options]="inputs().options" [editable]="true" />
      </jig-input-field>
    `,
      imports: ['select', 'inputField'],
    },
    { inputs: { options: ['Alpha', 'Bravo', 'Charlie'] } }
  );

  const input = page.locator('input').first();
  await input.evaluate((el: HTMLInputElement) => (el.value = 'Alpha'));
  const box = (await page.locator('jig-input-field > div').first().boundingBox())!;
  const midY = box.y + box.height / 2;
  const caret = () => input.evaluate((el: HTMLInputElement) => el.selectionStart);

  // The input is nested two levels down (jig-select > .select-input > input) and
  // still claims the field's padding; the dropdown icon keeps the trailing strip.
  await page.mouse.click(box.x + 3, midY);
  expect(await input.evaluate(el => document.activeElement === el)).toBe(true);
  expect(await caret()).toBe(0);

  await page.mouse.click(box.x + box.width - 60, midY);
  expect(await caret()).toBe(5);

  await page.mouse.click(box.x + box.width / 2, box.y + box.height - 2);
  expect(await caret()).toBe(5);
});

test('base', async ({ page }, testInfo) => {
  const handle = await loadComponent(
    page,
    {
      template: `
      <jig-input-field style="width: 200px;">
        <jig-select [options]="inputs().options" [popoverOptions]="inputs().popoverOptions" />
      </jig-input-field>
    `,
      imports: ['select', 'inputField'],
    },
    {
      inputs: {
        options: exampleData.items.flatPreformatted,
        popoverOptions: <PopoverOptions>{ sizeConstraints: { maxHeight: '300px' } },
      },
    }
  );

  const select = new JigSelectHarness(page.locator('jig-select').first());

  await select.expectOpened(false);
  await select.open();
  const listBox = select.listBox;
  const scroller = listBox.scroller;

  await scroller.expectItemsCount(exampleData.items.flatPreformatted.length);
  await scroller.expectItemsTexts(
    exampleData.items.flatPreformatted.map(item => item.label) as string[]
  );
  await expectScreenshot(page, testInfo, 'opened');
  await select.clickItemByText(exampleData.items.flatPreformatted[0].label as string);
  await expectScreenshot(page, testInfo, 'selected');

  await select.open();
  await select.clickItemByText(exampleData.items.flatPreformatted[15].label as string);
  await select.open();
  await expect(
    scroller.getItemByText(exampleData.items.flatPreformatted[15].label as string)
  ).toBeInViewport({ ratio: 1 });
  await expectScreenshot(page, testInfo, 'auto-scrolled');
});

test('virtual', async ({ page }, testInfo) => {
  const handle = await loadComponent(
    page,
    {
      template: `
      <jig-input-field style="width: 200px;">
        <jig-select
          [virtual]="true"
          [itemHeight]="34"
          [options]="inputs().options"
          [popoverOptions]="inputs().popoverOptions" />
      </jig-input-field>
    `,
      imports: ['select', 'inputField'],
    },
    {
      inputs: {
        options: exampleData.items.flatPreformatted,
        popoverOptions: <PopoverOptions>{ sizeConstraints: { maxHeight: '300px' } },
      },
    }
  );

  const select = new JigSelectHarness(page.locator('jig-select').first());

  await select.expectOpened(false);
  await select.open();
  const listBox = select.listBox;
  const scroller = listBox.scroller;

  await scroller.expectItemsCountBetween(12, 15);
  await expectScreenshot(page, testInfo, 'opened');
  await select.clickItemByText(exampleData.items.flatPreformatted[0].label as string);
  await expectScreenshot(page, testInfo, 'selected');

  await select.open();
  await expect(
    scroller.getItemByText(exampleData.items.flatPreformatted[15].label as string)
  ).not.toBeVisible();
  await scroller.scrollToIndex(15, 34);
  await expect(
    scroller.getItemByText(exampleData.items.flatPreformatted[15].label as string)
  ).toBeInViewport();
  await select.clickItemByText(exampleData.items.flatPreformatted[15].label as string);
  await select.open();
  await expect(
    scroller.getItemByText(exampleData.items.flatPreformatted[15].label as string)
  ).toBeInViewport({ ratio: 1 });
  await expectScreenshot(page, testInfo, 'auto-scrolled');
});

test('grouped', async ({ page }, testInfo) => {
  const handle = await loadComponent(
    page,
    {
      template: `
      <jig-input-field style="width: 200px;">
        <jig-select
          [options]="inputs().options"
          [popoverOptions]="inputs().popoverOptions" />
      </jig-input-field>
    `,
      imports: ['select', 'inputField'],
    },
    {
      inputs: {
        options: exampleData.items.groupedPreformatted,
        popoverOptions: <PopoverOptions>{ sizeConstraints: { maxHeight: '300px' } },
      },
    }
  );

  const select = new JigSelectHarness(page.locator('jig-select').first());

  await select.expectOpened(false);
  await select.open();
  const listBox = select.listBox;
  const scroller = listBox.scroller;

  await scroller.expectItemsCount(exampleData.items.flatPreformatted.length);
  await scroller.expectStickyItemsCount(exampleData.items.groupedPreformatted.length);
  await expectScreenshot(page, testInfo, 'opened');
  await select.clickItemByText(exampleData.items.flatPreformatted[0].label as string);
  await select.expectSelectedItemText(exampleData.items.flatPreformatted[0].label as string);
});

test('templates', async ({ page }, testInfo) => {
  const handle = await loadComponent(
    page,
    {
      template: `
      <jig-input-field style="width: 200px;">
        <jig-select
        [options]="inputs().options"
        [popoverOptions]="inputs().popoverOptions">
          <ng-template #item let-item>
            👀{{ item?.label }}
          </ng-template>
          <ng-template #selectedItem let-item>
            ✅{{ item?.label }}
          </ng-template>
          <ng-template #group let-item>
            ⭐{{ item?.label }}
          </ng-template>
        </jig-select>
      </jig-input-field>
    `,
      imports: ['select', 'inputField'],
    },
    {
      inputs: {
        options: exampleData.items.groupedPreformatted,
        popoverOptions: <PopoverOptions>{ sizeConstraints: { maxHeight: '300px' } },
      },
    }
  );

  const select = new JigSelectHarness(page.locator('jig-select').first());

  await select.expectOpened(false);
  await select.open();
  const listBox = select.listBox;
  const scroller = listBox.scroller;

  await scroller.expectItemsCount(exampleData.items.flatPreformatted.length);
  await scroller.expectStickyItemsCount(exampleData.items.groupedPreformatted.length);
  await expectScreenshot(page, testInfo, 'opened');
  await select.clickItemByText(`👀${exampleData.items.flatPreformatted[0].label as string}`);
  await select.expectSelectedItemText(`✅${exampleData.items.flatPreformatted[0].label as string}`);
});

test('filter', async ({ page }, testInfo) => {
  const handle = await loadComponent(
    page,
    {
      template: `
      <jig-input-field style="width: 200px;">
        <jig-select
          [options]="inputs().options"
          [popoverOptions]="inputs().popoverOptions"
          [filter]="inputs().filter"
        />
      </jig-input-field>
    `,
      imports: ['select', 'inputField'],
    },
    {
      inputs: {
        options: exampleData.items.groupedPreformatted,
        popoverOptions: <PopoverOptions>{ sizeConstraints: { maxHeight: '300px' } },
        filter: true,
      },
    }
  );

  const select = new JigSelectHarness(page.locator('jig-select').first());

  await select.expectOpened(false);
  await select.open();
  const listBox = select.listBox;
  const scroller = listBox.scroller;

  await scroller.expectItemsCount(exampleData.items.flatPreformatted.length);
  await scroller.expectStickyItemsCount(exampleData.items.groupedPreformatted.length);

  await select.filter.children.input.fill('ger');
  await scroller.expectItemsTexts(['Nigeria', 'Algeria', 'Germany']);
  await scroller.expectStickyItemsTexts(['Africa', 'Europe']);
  await expectScreenshot(page, testInfo, 'filtered');

  await select.filter.children.input.fill('Ocea');
  await scroller.expectItemsTexts([
    'Australia',
    'New Zealand',
    'Fiji',
    'Papua New Guinea',
    'Solomon Islands',
  ]);
  await scroller.expectStickyItemsTexts(['Oceania']);
});

test('editable', async ({ page }, testInfo) => {
  const handle = await loadComponent(
    page,
    {
      template: `
      <jig-input-field style="width: 200px;">
        <jig-select
          [options]="inputs().options"
          [popoverOptions]="inputs().popoverOptions"
          [editable]="true"
          (valueChange)="output('value', $event)"
        />
      </jig-input-field>
    `,
      imports: ['select', 'inputField'],
    },
    {
      inputs: {
        options: exampleData.items.groupedPreformatted,
        popoverOptions: <PopoverOptions>{ sizeConstraints: { maxHeight: '300px' } },
      },
    }
  );

  const select = new JigSelectHarness(page.locator('jig-select').first());

  await select.expectOpened(false);
  await select.open();
  const listBox = select.listBox;
  const scroller = listBox.scroller;

  await scroller.expectItemsCount(exampleData.items.flatPreformatted.length);
  await scroller.expectStickyItemsCount(exampleData.items.groupedPreformatted.length);

  await select.inputEditable.fill('ger');

  expect(await handle.getOutputLog()).toEqual({ value: ['ger'] });

  await scroller.expectItemsTexts(['Nigeria', 'Algeria', 'Germany']);
  await scroller.expectStickyItemsTexts(['Africa', 'Europe']);
  await expectScreenshot(page, testInfo, 'filtered');

  await select.clickItemByText('Germany');

  expect(await handle.getOutputLog()).toEqual({ value: ['ger', 'Germany'] });
});

test('multiple', async ({ page }, testInfo) => {
  const handle = await loadComponent(
    page,
    {
      template: `
      <jig-input-field style="width: 200px;">
        <jig-select
          [multiple]="true"
          [options]="inputs().options"
          [popoverOptions]="inputs().popoverOptions" />
      </jig-input-field>
    `,
      imports: ['select', 'inputField'],
    },
    {
      inputs: {
        options: exampleData.items.flatPreformatted,
        popoverOptions: <PopoverOptions>{ sizeConstraints: { maxHeight: '300px' } },
      },
    }
  );

  const select = new JigSelectHarness(page.locator('jig-select').first());

  await select.expectOpened(false);
  await select.open();
  const listBox = select.listBox;
  const scroller = listBox.scroller;
  await scroller.expectItemsCount(exampleData.items.flatPreformatted.length);
  await expectScreenshot(page, testInfo, 'opened');
  await select.clickItemByText(exampleData.items.flatPreformatted[0].label as string, false);
  await select.expectSelectedItemText(exampleData.items.flatPreformatted[0].label as string);

  await expectScreenshot(page, testInfo, 'selected-1');
  await select.clickItemByText(exampleData.items.flatPreformatted[1].label as string, false);
  await select.clickItemByText(exampleData.items.flatPreformatted[2].label as string, false);
  await select.clickItemByText(exampleData.items.flatPreformatted[3].label as string, false);
  await select.clickItemByText(exampleData.items.flatPreformatted[4].label as string, false);
  await select.multipleItemView.expectItemVisibleCount(2);
  await select.multipleItemView.expectItemOverflowingCount(3);
  await select.multipleItemView.expectItemVisibleTexts([
    `${exampleData.items.flatPreformatted[0].label}, `,
    `${exampleData.items.flatPreformatted[1].label}, `,
  ]);

  await expectScreenshot(page, testInfo, 'selected-4');
  await select.clickItemByText(exampleData.items.flatPreformatted[5].label as string, false);
  await select.clickItemByText(exampleData.items.flatPreformatted[6].label as string, false);
  await select.clickItemByText(exampleData.items.flatPreformatted[7].label as string, false);
  await select.clickItemByText(exampleData.items.flatPreformatted[8].label as string, false);
  await select.multipleItemView.expectItemVisibleCount(2);
  await select.multipleItemView.expectItemOverflowingCount(7);
  await select.multipleItemView.expectItemVisibleTexts([
    `${exampleData.items.flatPreformatted[0].label}, `,
    `${exampleData.items.flatPreformatted[1].label}, `,
  ]);

  await select.close();
  await expectScreenshot(page, testInfo, 'closed');
});

test('invalid', async ({ page }, testInfo) => {
  const handle = await loadComponent(
    page,
    {
      template: `
      <jig-input-field style="width: 200px;">
        <jig-select [invalid]="inputs().invalid" [touched]="inputs().touched" [options]="inputs().options" [popoverOptions]="inputs().popoverOptions" />
      </jig-input-field>
    `,
      imports: ['select', 'inputField'],
    },
    {
      inputs: {
        options: exampleData.items.flatPreformatted,
        popoverOptions: <PopoverOptions>{ sizeConstraints: { maxHeight: '300px' } },
        invalid: true,
        touched: true,
      },
    }
  );

  const select = new JigSelectHarness(page.locator('jig-select').first());

  await select.expectOpened(false);
  await expectScreenshot(page, testInfo, 'invalid');
  await select.open();
  await expectScreenshot(page, testInfo, 'invalid-open');
  await select.clickItemByText(exampleData.items.flatPreformatted[0].label as string);
  await select.expectOpened(false);
  await expectScreenshot(page, testInfo, 'invalid-selected');
  await handle.setInputs({
    invalid: false,
  });
  await expectScreenshot(page, testInfo, 'valid');
});

function setupKeyboard(page: import('@playwright/test').Page) {
  return loadComponent(
    page,
    {
      template: `
      <jig-input-field style="width: 200px;">
        <jig-select
          [options]="inputs().options"
          [popoverOptions]="inputs().popoverOptions"
          (valueChange)="output('value', $event)"
        />
      </jig-input-field>
    `,
      imports: ['select', 'inputField'],
    },
    {
      inputs: {
        options: exampleData.items.flatPreformatted,
        popoverOptions: <PopoverOptions>{ sizeConstraints: { maxHeight: '300px' } },
      },
    }
  );
}

test('Enter opens and closes popover', async ({ page }) => {
  await setupKeyboard(page);
  const select = new JigSelectHarness(page.locator('jig-select').first());

  await select.combobox.focus();
  await select.expectOpened(false);

  await page.keyboard.press('Enter');
  await select.expectOpened(true);

  await page.keyboard.press('Escape');
  await select.expectOpened(false);
});

test('arrow keys on a closed list open it without changing the value', async ({ page }) => {
  await setupKeyboard(page);
  const select = new JigSelectHarness(page.locator('jig-select').first());

  await select.combobox.focus();
  for (const key of ['ArrowDown', 'ArrowUp', 'Alt+ArrowDown', 'Space']) {
    await page.keyboard.press(key);
    await select.expectOpened(true);
    await page.keyboard.press('Escape');
    await select.expectOpened(false);
  }
  await expect(select.input).toHaveText(/^[\s​]*$/);
});

test('arrow keys navigate and Enter selects when popover is open', async ({ page }) => {
  const handle = await setupKeyboard(page);
  const select = new JigSelectHarness(page.locator('jig-select').first());

  await select.combobox.focus();
  await page.keyboard.press('Enter');
  await select.expectOpened(true);

  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');

  await select.expectOpened(false);
  await select.expectSelectedItemText('Nigeria');
  expect(await handle.getOutputLog()).toEqual({ value: ['ng'] });
});

test('combobox points aria-activedescendant at the highlighted option', async ({ page }) => {
  await setupKeyboard(page);
  const select = new JigSelectHarness(page.locator('jig-select').first());

  await select.combobox.focus();
  await page.keyboard.press('Enter');
  await select.expectOpened(true);
  await page.keyboard.press('ArrowDown');

  await expect(select.combobox).toHaveAttribute('aria-activedescendant', /.+/);
  const activeId = await select.combobox.getAttribute('aria-activedescendant');
  await expect(page.locator(`[id="${activeId}"]`)).toHaveAttribute('role', 'option');

  await page.keyboard.press('Escape');
  await expect(select.combobox).not.toHaveAttribute('aria-activedescendant');
});

test('Enter re-opens popover after selecting an item', async ({ page }) => {
  await setupKeyboard(page);
  const select = new JigSelectHarness(page.locator('jig-select').first());

  await select.combobox.focus();
  await page.keyboard.press('Enter');
  await select.expectOpened(true);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await select.expectOpened(false);

  await page.keyboard.press('Enter');
  await select.expectOpened(true);
});

test('arrow keys do not change the value after a prior selection', async ({ page }) => {
  await setupKeyboard(page);
  const select = new JigSelectHarness(page.locator('jig-select').first());

  await select.combobox.focus();
  await page.keyboard.press('Enter');
  await select.expectOpened(true);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await select.expectSelectedItemText('Nigeria');

  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await select.expectSelectedItemText('Nigeria');
});

const disabledOptions: JigItem<unknown, string>[] = [
  { label: 'Alpha', value: 'a' },
  { label: 'Bravo', value: 'b', disabled: true },
  { label: 'Charlie', value: 'c' },
  { label: 'Delta', value: 'd', disabled: true },
  { label: 'Echo', value: 'e' },
];

function setupDisabled(page: import('@playwright/test').Page) {
  return loadComponent(
    page,
    {
      template: `
      <jig-input-field style="width: 200px;">
        <jig-select
          [options]="inputs().options"
          [popoverOptions]="inputs().popoverOptions"
          (valueChange)="output('value', $event)"
        />
      </jig-input-field>
    `,
      imports: ['select', 'inputField'],
    },
    {
      inputs: {
        options: disabledOptions,
        popoverOptions: <PopoverOptions>{ sizeConstraints: { maxHeight: '300px' } },
      },
    }
  );
}

test('keyboard navigation skips disabled items', async ({ page }) => {
  const handle = await setupDisabled(page);
  const select = new JigSelectHarness(page.locator('jig-select').first());

  await select.combobox.focus();
  await page.keyboard.press('Enter');
  await select.expectOpened(true);

  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await select.expectSelectedItemText('Alpha');

  await select.combobox.focus();
  await page.keyboard.press('Enter');
  await select.expectOpened(true);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await select.expectSelectedItemText('Charlie');
  expect(await handle.getOutputLog()).toEqual({ value: ['a', 'c'] });
});

test('clicking disabled item does not select it', async ({ page }) => {
  await setupDisabled(page);
  const select = new JigSelectHarness(page.locator('jig-select').first());

  await select.open();
  const disabledItem = select.listBox.scroller.getItemByText('Bravo');
  await expect(disabledItem).toHaveAttribute('aria-disabled', 'true');
  await disabledItem.click({ force: true });
  await select.expectOpened(true);
  await expect(select.input).toHaveText(/^[\s​]*$/);
});

// A select whose trigger is taken out of the tab order (tabindex="-1", as an editable
// select does internally) still has to open from a click on the wrapping field, so the
// field can't rely on a focusable trigger to delegate to.
test('opens from the wrapping field padding with tabindex -1', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: `
      <jig-input-field style="width: 200px;">
        <jig-select [tabindex]="-1" [options]="inputs().options" />
      </jig-input-field>
    `,
      imports: ['select', 'inputField'],
    },
    {
      inputs: {
        options: exampleData.items.flatPreformatted,
      },
    }
  );

  const select = new JigSelectHarness(page.locator('jig-select').first());
  const field = page.locator('jig-input-field > div').first();

  await expect(field).toHaveCSS('cursor', 'pointer');
  await select.expectOpened(false);

  const box = (await field.boundingBox())!;
  await page.mouse.click(box.x + 3, box.y + box.height / 2);
  await select.expectOpened(true);
  // Focus must land on the select's own field, so keyboard navigation continues from the click.
  expect(await page.evaluate(() => document.activeElement?.closest('jig-select') !== null)).toBe(
    true
  );
});

test('accessibility (axe)', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: `
      <jig-input-field style="width: 200px;">
        <label id="select-a11y-label">Country</label>
        <jig-select
          [labelledBy]="'select-a11y-label'"
          [options]="inputs().options"
          [popoverOptions]="inputs().popoverOptions" />
      </jig-input-field>
    `,
      imports: ['select', 'inputField'],
    },
    {
      inputs: {
        options: exampleData.items.flatPreformatted,
        popoverOptions: <PopoverOptions>{ sizeConstraints: { maxHeight: '300px' } },
      },
    }
  );

  const select = new JigSelectHarness(page.locator('jig-select').first());
  // The listbox surface only exists once the popover is open.
  await select.open();

  await expectNoA11yViolations(page);
});

test('filter input keeps Home and End for the caret', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: `
      <jig-input-field style="width: 200px;">
        <jig-select [options]="inputs().options" [filter]="true" />
      </jig-input-field>
    `,
      imports: ['select', 'inputField'],
    },
    { inputs: { options: exampleData.items.groupedPreformatted } }
  );

  const select = new JigSelectHarness(page.locator('jig-select').first());
  await select.open();

  const input = select.filter.children.input;
  await input.fill('ger');
  const caret = () => input.locator.evaluate((el: HTMLInputElement) => el.selectionStart);

  await input.press('Home');
  expect(await caret()).toBe(0);
  await input.press('End');
  expect(await caret()).toBe(3);
});

// The select builds its list on jig-dropdown-list and projects its filter field
// into the dropdown's header slot. These assert the seam, not the list behaviour
// the tests above already cover.
test('builds its list on jig-dropdown-list', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `
        <jig-input-field style="width: 220px;">
          <jig-select
            inputId="sel"
            [options]="inputs().options"
            [filter]="inputs().filter"
            (valueChange)="output('valueChange', $event)"
          />
        </jig-input-field>
      `,
      imports: ['select', 'inputField'],
    },
    {
      inputs: {
        options: exampleData.items.flatPreformatted,
        filter: true,
      },
    }
  );

  const select = new JigSelectHarness(page.locator('jig-select'));

  await test.step('keeps the listbox and popover ids on the select inputId', async () => {
    await select.open();
    await expect(page.locator('#sel_listbox')).toBeVisible();
    await expect(page.locator('#sel_popover')).toBeAttached();
  });

  await test.step('projects the filter field into the dropdown header', async () => {
    await expect(select.dropdown.header).toBeVisible();
    await expect(select.dropdown.header.locator('input')).toBeVisible();
    // The forwarding getters keep pointing at the moved parts.
    await expect(select.popoverContent).toBeVisible();
    await expect(select.listBox.locator).toBeVisible();
  });

  await test.step('still clears the filter when the list closes', async () => {
    await select.filter.children.input.fill('ger');
    await select.close();
    await select.open();
    await select.filter.children.input.expectValue('');
  });

  await test.step('still delegates arrow navigation to the list box', async () => {
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await select.expectOpened(false);
    expect(await handle.getOutputLogAndClear()).toEqual({
      valueChange: [exampleData.items.flatPreformatted[0]?.value],
    });
  });
});

test('rtl', async ({ page }, testInfo) => {
  await useRtl(page);
  await loadComponent(
    page,
    {
      template: `
        <jig-input-field style="width: 300px;">
          <jig-select [options]="inputs().options" />
        </jig-input-field>
      `,
      imports: ['select', 'inputField'],
    },
    { inputs: { options: exampleData.items.flatPreformatted } }
  );

  // Open, so the dropdown's alignment against the field is what gets captured.
  const select = new JigSelectHarness(page.locator('jig-select'));
  await select.open();
  await select.expectOpened();
  await expect(select.listBox.item.first()).toBeVisible();
  await expectScreenshot(page, testInfo);
});

test('a pointer press on the chevron does not mark the select touched', async ({ page }) => {
  const handle = await loadComponent(page, {
    template: `
      <jig-input-field style="width: 240px">
        <jig-select [options]="[{ value: 'a', label: 'Alpha' }]" (touchedChange)="output('touched', $event)" />
      </jig-input-field>`,
    imports: ['inputField', 'select'],
  });
  const select = new JigSelectHarness(page.locator('jig-select'));
  await select.combobox.focus();

  const box = (await select.icon.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(150);
  await page.mouse.up();

  await select.expectOpened(true);
  expect((await handle.getOutputLog())['touched']).toBeUndefined();
});

test('editable select is named by its label input', async ({ page }) => {
  await loadComponent(page, {
    template: `<jig-select [editable]="true" label="City" [options]="[{ value: 'b', label: 'Berlin' }]" />`,
    imports: ['select'],
  });

  await expect(page.getByRole('combobox', { name: 'City' })).toBeVisible();
});

test('a pointer open of a standalone select focuses its combobox', async ({ page }) => {
  await loadComponent(page, {
    template: `<jig-select style="width: 240px" [options]="[{ value: 'a', label: 'Alpha' }]" />`,
    imports: ['select'],
  });
  const select = new JigSelectHarness(page.locator('jig-select'));

  await select.icon.click();
  await select.expectOpened(true);
  await expect(select.combobox).toBeFocused();
});

test('a projected editable input keeps its own id', async ({ page }) => {
  await loadComponent(page, {
    template: `
      <label for="city">City</label>
      <jig-select [editable]="true" [options]="[{ value: 'b', label: 'Berlin' }]">
        <input jigInput id="city" />
      </jig-select>`,
    imports: ['select', 'input'],
  });

  await expect(page.getByRole('combobox', { name: 'City' })).toHaveAttribute('id', 'city');
});

const FALSY_OPTIONS = [
  { label: 'Empty', value: '' },
  { label: 'Zero', value: 0 },
  { label: 'Alpha', value: 'a' },
  { label: 'Beta', value: 'b' },
];

test.describe('falsy option values', () => {
  for (const [value, label] of [
    ['', 'Empty'],
    [0, 'Zero'],
  ] as const) {
    test(`single: the option with value ${JSON.stringify(value)} is displayed and selected`, async ({
      page,
    }) => {
      await loadComponent(
        page,
        {
          template: `<jig-select [options]="inputs().options" [value]="inputs().value" />`,
          imports: ['select'],
        },
        { inputs: { options: FALSY_OPTIONS, value } }
      );

      const select = new JigSelectHarness(page.locator('jig-select').first());
      await select.expectSelectedItemText(label);
      await select.open();
      await expect(select.listBox.itemSelected).toHaveCount(1);
      await expect(select.listBox.itemSelected).toHaveText(label);
      await expect(select.listBox.item.filter({ hasText: label })).toHaveAttribute(
        'aria-selected',
        'true'
      );
    });
  }

  test('multiple: options with value "" and 0 are displayed and selected', async ({ page }) => {
    await loadComponent(
      page,
      {
        template: `<jig-select [multiple]="true" [options]="inputs().options" [value]="inputs().value" />`,
        imports: ['select'],
      },
      { inputs: { options: FALSY_OPTIONS, value: ['', 0] } }
    );

    const select = new JigSelectHarness(page.locator('jig-select').first());
    await expect(select.combobox).toContainText('Empty');
    await expect(select.combobox).toContainText('Zero');
    await select.open();
    await expect(select.listBox.itemSelected).toHaveCount(2);
  });
});

test.describe('multiple with an unknown value', () => {
  const template = `
    <jig-select
      [multiple]="true"
      [options]="inputs().options"
      [value]="inputs().value"
      (valueChange)="output('value', $event)" />`;

  test('does not throw, skips the unknown value and keeps it in the model', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    const handle = await loadComponent(
      page,
      { template, imports: ['select'] },
      { inputs: { options: FALSY_OPTIONS, value: ['a', 'gone'] } }
    );

    const select = new JigSelectHarness(page.locator('jig-select').first());
    await expect(select.combobox).toContainText('Alpha');
    await expect(select.combobox).not.toContainText('gone');

    await select.open();
    await expect(select.listBox.itemSelected).toHaveCount(1);
    await select.clickItemByText('Beta', false);

    expect((await handle.getOutputLog())['value']?.at(-1)).toEqual(['gone', 'a', 'b']);
    expect(errors).toEqual([]);
  });

  test('renders an empty selection when every value is unknown', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await loadComponent(
      page,
      { template, imports: ['select'] },
      { inputs: { options: FALSY_OPTIONS, value: ['gone'] } }
    );

    const select = new JigSelectHarness(page.locator('jig-select').first());
    await select.open();
    await expect(select.listBox.itemSelected).toHaveCount(0);
    expect(errors).toEqual([]);
  });
});

test.describe('popup position', () => {
  const SHORT = ['Alpha', 'Bravo', 'Charlie', 'Delta'];
  const LONG = Array.from({ length: 200 }, (_, i) => `Option ${i + 1}`);

  async function openSelect(
    page: Page,
    opts: { width?: number; height: number; top: number; options: string[]; css?: string }
  ) {
    const width = opts.width ?? 1280;
    await page.setViewportSize({ width, height: opts.height });
    await loadComponent(
      page,
      {
        template: `
          <div style="padding: ${opts.top}px 0 0 ${width > 600 ? 400 : 20}px">
            <jig-input-field style="width: 240px;"><jig-select [options]="inputs().options" /></jig-input-field>
          </div>`,
        imports: ['select', 'inputField'],
      },
      { inputs: { options: opts.options } }
    );
    if (opts.css) {
      await page.addStyleTag({ content: opts.css });
    }
    const select = new JigSelectHarness(page.locator('jig-select').first());
    const field = (await page.locator('jig-input-field').boundingBox())!;
    await select.open();
    const popup = (await select.dropdown.popover.boundingBox())!;
    return { select, field, popup };
  }

  for (const height of [800, 600]) {
    test(`opens under its field in a ${height}px viewport and is as tall as its content`, async ({
      page,
    }) => {
      const { field, popup } = await openSelect(page, { height, top: 150, options: SHORT });
      const fieldBottom = field.y + field.height;
      expect(popup.y).toBeGreaterThanOrEqual(fieldBottom - 2);
      expect(popup.y).toBeLessThanOrEqual(fieldBottom + 12);
      expect(Math.abs(popup.x - field.x)).toBeLessThanOrEqual(4);
      // The select's minimum height is 250px; the room around it must not stretch it further.
      expect(popup.height).toBeLessThanOrEqual(260);
    });
  }

  test('flips above a field near the bottom and stays next to it', async ({ page }) => {
    const { field, popup } = await openSelect(page, { height: 800, top: 560, options: SHORT });
    expect(popup.y + popup.height).toBeLessThanOrEqual(field.y + 2);
    expect(popup.y + popup.height).toBeGreaterThanOrEqual(field.y - 12);
    expect(popup.height).toBeLessThanOrEqual(260);
  });

  test('a long list is capped by the room below and scrolls', async ({ page }) => {
    const { select, field, popup } = await openSelect(page, {
      height: 600,
      top: 150,
      options: LONG,
    });
    expect(popup.y).toBeGreaterThanOrEqual(field.y + field.height - 2);
    expect(popup.y + popup.height).toBeLessThanOrEqual(600);
    expect(popup.height).toBeGreaterThan(250);
    const listBox = select.listBox.locator;
    expect(await listBox.evaluate(el => el.scrollHeight > el.clientHeight)).toBe(true);
  });

  test('padded popup content does not push the popup away from its field', async ({ page }) => {
    const { field, popup } = await openSelect(page, {
      height: 800,
      top: 150,
      options: SHORT,
      css: '[popover] > * { padding-block: 16px !important; }',
    });
    expect(popup.y).toBeGreaterThanOrEqual(field.y + field.height - 2);
    expect(popup.y).toBeLessThanOrEqual(field.y + field.height + 12);
    expect(Math.abs(popup.x - field.x)).toBeLessThanOrEqual(4);
  });

  // Padding and border on the popup add to its height, so a list sized to the room must still fit it.
  for (const [width, height] of [
    [1280, 800],
    [1280, 600],
    [375, 667],
  ]) {
    test(`a long list with a padded popup stays attached in ${width}x${height}`, async ({
      page,
    }) => {
      const long = Array.from({ length: 419 }, (_, i) => `Option ${i + 1}`);
      const { field, popup } = await openSelect(page, {
        width,
        height,
        top: Math.round(height / 2) - 60,
        options: long,
        css: '[popover] { padding-block: 4px !important; box-sizing: content-box !important; }',
      });
      const fieldBottom = field.y + field.height;
      const below = Math.abs(popup.y - fieldBottom) <= 12;
      const above = Math.abs(popup.y + popup.height - field.y) <= 12;
      expect(below || above, 'adjacent to the field, below or above').toBe(true);
      expect(popup.y).toBeGreaterThanOrEqual(0);
      expect(popup.y + popup.height).toBeLessThanOrEqual(height);
      expect(Math.abs(popup.x - field.x)).toBeLessThanOrEqual(6);
    });
  }

  // In a dialog the field sits mid-viewport: the list flips above it and its content must scroll, not overflow.
  for (const [count, width, height, filler] of [
    [419, 1280, 600, 120],
    [419, 1280, 600, 240],
    [419, 375, 667, 120],
    [60, 1280, 600, 240],
    [60, 375, 667, 240],
  ]) {
    test(`a ${count} option list in a dialog scrolls inside the room in ${width}x${height} (${filler}px above)`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await loadComponent(
        page,
        {
          template: `
            <jig-dialog title="Dialog" [open]="true" [modal]="true" [size]="{ width: '420px', maxWidth: '95vw' }">
              <div style="height: ${filler}px"></div>
              <jig-input-field><jig-select [options]="inputs().options" /></jig-input-field>
              <div style="height: 30px"></div>
            </jig-dialog>`,
          imports: ['dialog', 'select', 'inputField'],
        },
        { inputs: { options: Array.from({ length: count }, (_, i) => `Option ${i + 1}`) } }
      );
      const select = new JigSelectHarness(page.locator('jig-select').first());
      const field = (await page.locator('jig-input-field').boundingBox())!;
      await select.open();
      // The popup keeps moving until its size has settled.
      await expect
        .poll(async () => (await select.dropdown.popover.boundingBox())!.height)
        .toBeGreaterThan(0);
      await page.waitForTimeout(300);
      const popup = (await select.dropdown.popover.boundingBox())!;
      const below = Math.abs(popup.y - (field.y + field.height)) <= 14;
      const above = Math.abs(popup.y + popup.height - field.y) <= 14;
      expect(below || above, 'adjacent to the field, below or above').toBe(true);
      expect(popup.y).toBeGreaterThanOrEqual(0);
      expect(popup.y + popup.height).toBeLessThanOrEqual(height);
      expect(Math.abs(popup.x - field.x)).toBeLessThanOrEqual(6);
      const content = await select.dropdown.popover.evaluate(el => {
        const first = el.firstElementChild as HTMLElement;
        const list = el.querySelector('jig-list-box') as HTMLElement;
        return {
          contentHeight: first.getBoundingClientRect().height,
          wrapperHeight: el.getBoundingClientRect().height,
          scrolls: list.scrollHeight > list.clientHeight,
        };
      });
      expect(content.scrolls, 'the list scrolls inside the popup').toBe(true);
      expect(content.contentHeight, 'content stays inside the popup').toBeLessThanOrEqual(
        content.wrapperHeight + 1
      );
    });
  }
});

test.describe('typeahead', () => {
  const options = ['Alpha', 'New York', 'New Zealand', 'Norway'].map(label => ({
    label,
    value: label,
  }));
  const highlighted = (page: Page) => page.locator('[role="option"][class*="highlighted"]');

  test('typing opens the list and moves the highlight, spaces included', async ({ page }) => {
    const handle = await loadComponent(
      page,
      {
        template: `<jig-select label="Place" [options]="inputs().options" (valueChange)="output('value', $event)" />`,
        imports: ['select'],
      },
      { inputs: { options } }
    );
    const select = new JigSelectHarness(page.locator('jig-select'));
    await select.combobox.focus();

    await page.keyboard.type('new z');
    await select.expectOpened(true);
    await expect(highlighted(page)).toHaveText('New Zealand');
    await expect(select.combobox).toHaveAttribute('aria-activedescendant', /New Zealand$/);
    expect((await handle.getOutputLog())['value']).toBeUndefined();

    await page.keyboard.press('Enter');
    await select.expectOpened(false);
    await select.expectSelectedItemText('New Zealand');

    await page.waitForTimeout(600);
    await page.keyboard.type('nn');
    await expect(highlighted(page)).toHaveText('New York');
  });

  test('typing in an editable select stays text', async ({ page }) => {
    await loadComponent(
      page,
      {
        template: `<jig-select label="Place" [editable]="true" [options]="inputs().options" />`,
        imports: ['select'],
      },
      { inputs: { options } }
    );
    const select = new JigSelectHarness(page.locator('jig-select'));
    await select.inputEditable.focus();
    await page.keyboard.press('ArrowDown');
    await select.expectOpened(true);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.type('New Y');
    await select.inputEditable.expectValue('New Y');
  });
});

test.describe('filter focus', () => {
  const template = `
    <div style="height: 1200px"></div>
    <jig-input-field style="width: 240px">
      <jig-select label="Country" [options]="inputs().options" [filter]="true" (valueChange)="output('value', $event)" />
    </jig-input-field>
    <div style="height: 1200px"></div>`;
  const io = { inputs: { options: exampleData.items.flatPreformatted } };

  for (const opening of ['mouse', 'keyboard'] as const) {
    test(`typing filters right after opening by ${opening}`, async ({ page }) => {
      const handle = await loadComponent(page, { template, imports: ['select', 'inputField'] }, io);
      const select = new JigSelectHarness(page.locator('jig-select'));
      const filter = select.filter.children.input;
      const open = async () => {
        if (opening === 'mouse') {
          await select.icon.click();
        } else {
          await page.keyboard.press('Enter');
        }
        await select.expectOpened(true);
      };
      await select.combobox.focus();
      // WebKit scrolls to the focused element in a later task.
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
      const scrollY = await page.evaluate(() => window.scrollY);

      await open();
      await expect(filter.locator).toBeFocused();
      expect(await page.evaluate(() => window.scrollY)).toBe(scrollY);

      await page.keyboard.type('ger');
      await select.listBox.scroller.expectItemsTexts(['Nigeria', 'Algeria', 'Germany']);
      await page.keyboard.press('ArrowDown');
      await expect(filter.locator).toHaveAttribute('aria-activedescendant', /.+/);

      // The highlighted option leaves the list, so Enter must not pick it.
      await page.keyboard.type('m');
      await select.listBox.scroller.expectItemsTexts(['Germany']);
      await expect(filter.locator).not.toHaveAttribute('aria-activedescendant');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await select.expectOpened(false);
      await expect(select.combobox).toBeFocused();
      await select.expectSelectedItemText('Germany');
      expect((await handle.getOutputLog())['value']).toHaveLength(1);

      await open();
      await expect(filter.locator).toBeFocused();
      await page.keyboard.press('Escape');
      await select.expectOpened(false);
      await expect(select.combobox).toBeFocused();

      await open();
      await select.clickItemByText('Germany');
      await expect(select.combobox).toBeFocused();
    });
  }

  test('inside a popover the combobox gets the focus back too', async ({ page }) => {
    await loadComponent(
      page,
      {
        template: `
          <button #anchor (click)="popover.show()">Open</button>
          <jig-popover #popover [anchor]="anchor">
            <jig-select label="Country" [options]="inputs().options" [filter]="true" />
          </jig-popover>`,
        imports: ['select', 'popover'],
      },
      io
    );
    const select = new JigSelectHarness(page.locator('jig-select'));
    await page.locator('button').first().click();
    await select.open();
    await expect(select.filter.children.input.locator).toBeFocused();
    await page.keyboard.press('Escape');
    await select.expectOpened(false);
    await expect(select.combobox).toBeFocused();
  });

  test('a touch does not focus the filter field', async ({ page }) => {
    await loadComponent(page, { template, imports: ['select', 'inputField'] }, io);
    const select = new JigSelectHarness(page.locator('jig-select'));
    await select.icon.evaluate(el =>
      el.dispatchEvent(new PointerEvent('click', { pointerType: 'touch', bubbles: true }))
    );
    await select.expectOpened(true);
    await expect(select.combobox).toBeFocused();
  });
});

for (const virtual of [false, true]) {
  test(`every opening shows the selected option${virtual ? ' of a virtual list' : ''}`, async ({
    page,
  }) => {
    const options = Array.from({ length: 100 }, (_, i) => ({ label: `Option ${i}`, value: i }));
    const handle = await loadComponent(
      page,
      {
        template: `<jig-select label="Option" [options]="inputs().options" [value]="inputs().value" [virtual]="inputs().virtual" [itemHeight]="34" />`,
        imports: ['select'],
      },
      { inputs: { options, virtual, value: 99 } }
    );
    const select = new JigSelectHarness(page.locator('jig-select'));
    for (const value of [99, 0, 60]) {
      await handle.setInputs({ value });
      await select.open();
      const option = select.listBox.scroller.getItemByText(`Option ${value}`).first();
      await expect(option).toBeInViewport({ ratio: 1 });
      await page.keyboard.press('Escape');
      await select.expectOpened(false);
    }
  });
}

test('editableAutoFilter=false keeps every option while typing', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: `
        <jig-input-field label="Letter">
          <jig-select [editable]="true" [editableAutoFilter]="false" [options]="inputs().options" />
        </jig-input-field>`,
      imports: ['select', 'inputField'],
    },
    { inputs: { options: ['Alpha', 'Bravo', 'Charlie'].map(label => ({ label, value: label })) } }
  );
  const select = new JigSelectHarness(page.locator('jig-select'));
  await select.open();
  await page.getByRole('combobox').fill('Al');
  await expect(select.dropdown.listBox.item).toHaveText(['Alpha', 'Bravo', 'Charlie']);
});

test('scrollToSelectedItemOnOpen=false opens the list at its start', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: `
        <jig-input-field label="Number">
          <jig-select [scrollToSelectedItemOnOpen]="false" value="Item 59" [options]="inputs().options" />
        </jig-input-field>`,
      imports: ['select', 'inputField'],
    },
    { inputs: { options: Array.from({ length: 60 }, (_, i) => `Item ${i}`) } }
  );
  const select = new JigSelectHarness(page.locator('jig-select'));
  await select.open();
  await expect(select.dropdown.listBox.item.first()).toBeInViewport();
});

test('placeholder shows without a value, filterText filters from outside', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `
        <jig-input-field label="Letter">
          <jig-select placeholder="Pick one" [filter]="true" [filterText]="inputs().text"
            (filterTextChange)="output('text', $event)" [options]="[{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Bravo' }]" />
        </jig-input-field>`,
      imports: ['select', 'inputField'],
    },
    { inputs: { text: null } }
  );
  const select = new JigSelectHarness(page.locator('jig-select'));
  await expect(select.locator.getByText('Pick one')).toBeVisible();
  await select.open();
  await expect(select.dropdown.listBox.item).toHaveCount(2);

  await handle.setInputs({ text: 'br' });
  await expect(select.dropdown.listBox.item).toHaveText(['Bravo']);
  await select.clickItemByText('Bravo');
  await expect(select.locator.getByText('Pick one')).toHaveCount(0);
});
