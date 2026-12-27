import test, { expect, type Locator, type Page } from '@playwright/test';
import {
  JigCalendarHarness,
  JigInputFieldHarness,
  JigListBoxHarness,
  JigMaskInputHarness,
  JigMenuHarness,
  JigSelectButtonHarness,
  JigSwitchHarness,
  JigTabsHarness,
  JigTreeHarness,
} from '@awdlab/jig-playwright';
import { loadComponent } from '../helper/load-component';

const background = (locator: Locator) =>
  locator.evaluate(el => getComputedStyle(el).backgroundColor);
const outlineStyle = (locator: Locator) =>
  locator.evaluate(el => getComputedStyle(el).outlineStyle);

/** Forced backgrounds can compute differently while looking the same, so compare with the system colour. */
const systemHighlight = (page: Page) =>
  page.evaluate(() => {
    const probe = document.body.appendChild(document.createElement('i'));
    probe.style.cssText = 'forced-color-adjust: none; background-color: Highlight';
    const color = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return color;
  });

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
});

test('switch shows its track, thumb and state', async ({ page }) => {
  const handle = await loadComponent(
    page,
    { template: `<jig-switch [value]="inputs().value" />`, imports: ['switch'] },
    { inputs: { value: false } }
  );
  const switchControl = new JigSwitchHarness(page.locator('jig-switch'));
  const track = page.locator(switchControl.classes.track);
  const thumb = page.locator(switchControl.classes.thumb);

  await expect(track).toHaveCSS('border-top-style', 'solid');
  const off = await background(track);
  expect(await background(thumb)).not.toBe(off);

  await handle.setInputs({ value: true });
  await switchControl.expectValue(true);
  await expect.poll(() => background(track)).not.toBe(off);
  expect(await background(thumb)).not.toBe(await background(track));

  await page.keyboard.press('Tab');
  await expect(switchControl.input).toBeFocused();
  await expect(track).toHaveCSS('outline-style', 'solid');
});

test('menu highlights the focused item', async ({ page }) => {
  await loadComponent(
    page,
    { template: `<jig-menu [items]="inputs().items" />`, imports: ['menu'] },
    {
      inputs: {
        items: [
          { id: 1, label: 'Cut' },
          { id: 2, label: 'Copy' },
        ],
      },
    }
  );
  const menu = new JigMenuHarness(page.locator('jig-menu'));

  await menu.getItemByIndex(0).focus();
  await page.keyboard.press('ArrowDown');
  await expect(menu.getItemByIndex(1)).toBeFocused();
  await expect.poll(() => background(menu.getItemByIndex(1))).toBe(await systemHighlight(page));
});

test('calendar highlights the selected day', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: `<jig-calendar [inline]="true" [value]="inputs().value" />`,
      imports: ['calendar'],
    },
    { inputs: { value: new Date(2026, 2, 18, 12, 0, 0) } }
  );
  const calendar = new JigCalendarHarness(page.locator('jig-calendar'));

  await expect(calendar.daySelected).toHaveText('18');
  expect(await background(calendar.daySelected)).toBe(await systemHighlight(page));
});

test('select button highlights the selected option', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: `<jig-select-button [options]="inputs().options" [value]="2" />`,
      imports: ['selectButton'],
    },
    {
      inputs: {
        options: [
          { label: 'List', value: 1 },
          { label: 'Grid', value: 2 },
        ],
      },
    }
  );
  const selectButton = new JigSelectButtonHarness(page.locator('jig-select-button'));
  const button = (index: number) => selectButton.getButtonByIndex(index).locator.locator('button');

  await selectButton.expectSelected(1);
  await expect(button(0)).toHaveCSS('border-top-style', 'solid');
  expect(await background(button(1))).toBe(await systemHighlight(page));
});

test('tabs highlight the active tab', async ({ page }) => {
  await loadComponent(page, {
    template: `
      <jig-tabs>
        <jig-tab tabId="a"><ng-template #header>A</ng-template></jig-tab>
        <jig-tab tabId="b"><ng-template #header>B</ng-template></jig-tab>
      </jig-tabs>`,
    imports: ['tabs', 'tab'],
  });
  const tabs = new JigTabsHarness(page.locator('jig-tabs'));

  await tabs.getTabByIndex(1).select();
  await tabs.getTabByIndex(1).expectActive();
  await expect
    .poll(() => background(tabs.getTabByIndex(1).header))
    .toBe(await systemHighlight(page));
});

test('only the focused input field and otp cell look focused', async ({ page }) => {
  await loadComponent(page, {
    template: `
      <jig-input-field label="First"><input jigInput /></jig-input-field>
      <jig-input-field label="Second"><input jigInput /></jig-input-field>
      <jig-otp [length]="2" />`,
    imports: ['inputField', 'input', 'otp'],
  });
  const first = new JigInputFieldHarness(page.locator('jig-input-field').nth(0));
  const second = new JigInputFieldHarness(page.locator('jig-input-field').nth(1));
  const cells = page.locator('jig-otp input');

  await first.root.locator('input').focus();
  await expect.poll(() => outlineStyle(first.root)).toBe('solid');
  expect(await outlineStyle(second.root)).toBe('none');
  expect(await outlineStyle(cells.nth(0))).toBe('none');

  await cells.nth(0).focus();
  await expect.poll(() => outlineStyle(cells.nth(0))).toBe('solid');
  expect(await outlineStyle(first.root)).toBe('none');
});

for (const control of ['list-box', 'tree'] as const) {
  test(`${control} marks the highlighted and the selected item`, async ({ page }) => {
    await loadComponent(
      page,
      {
        template: `<jig-${control} [items]="inputs().items" [value]="2" style="display: block; height: 200px" />`,
        imports: [control === 'tree' ? 'tree' : 'listBox'],
      },
      {
        inputs: {
          items: [
            { label: 'Apple', value: 1 },
            { label: 'Banana', value: 2 },
            { label: 'Cherry', value: 3 },
          ],
        },
      }
    );
    const locator = page.locator(`jig-${control}`);
    const list = control === 'tree' ? new JigTreeHarness(locator) : new JigListBoxHarness(locator);

    await expect(list.itemSelected).toHaveText('Banana');
    expect(await background(list.itemSelected)).toBe(await systemHighlight(page));

    await locator.focus();
    await page.keyboard.press('End');
    await expect(list.itemHighlighted).toHaveText('Cherry');
    expect(await outlineStyle(list.itemHighlighted)).toBe('solid');
    expect(await outlineStyle(list.item.first())).toBe('none');
  });
}

test('mask input highlights the active section', async ({ page }) => {
  await loadComponent(page, {
    template: `<jig-mask-input mask="time" />`,
    imports: ['maskInput'],
  });
  const mask = new JigMaskInputHarness(page.locator('jig-mask-input'));
  const highlight = await systemHighlight(page);

  await mask.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => background(mask.sections.nth(1))).toBe(highlight);
  expect(await background(mask.sections.nth(0))).not.toBe(highlight);
});
