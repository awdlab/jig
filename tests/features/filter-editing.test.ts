import { JigFilterBuilderHarness, JigFilterFieldHarness } from '@awdlab/jig-playwright';
import test, { expect, type Page } from '../helper/test';
import { expectOutput, loadComponent } from '../helper/load-component';

/** `jig-filter-field` and `jig-filter-builder` share their editing behaviour, so both run every test. */
const CONTROLS = [
  {
    name: 'filterField',
    selector: 'jig-filter-field',
    harness: (page: Page) => new JigFilterFieldHarness(page.locator('jig-filter-field')),
    config: (rawValue: string) => ({
      dataType: 'string',
      matchMode: 'all',
      conditions: [{ operator: 'contains', rawValue }],
    }),
  },
  {
    name: 'filterBuilder',
    selector: 'jig-filter-builder',
    harness: (page: Page) => new JigFilterBuilderHarness(page.locator('jig-filter-builder')),
    config: (rawValue: string) => ({
      matchMode: 'all',
      conditions: [{ property: 'name', operator: 'contains', rawValue }],
    }),
  },
] as const;

const PROPERTIES = [{ key: 'name', label: 'Name', dataType: 'string' }];

for (const { name, selector, harness, config } of CONTROLS) {
  const load = (page: Page, attributes: string, inputs: Record<string, unknown> = {}) =>
    loadComponent(
      page,
      {
        template: `
          <${selector}
            label="Name"
            ${name === 'filterBuilder' ? '[properties]="inputs().properties"' : ''}
            [value]="inputs().value"
            (valueChange)="output('value', $event)"
            style="display: block; width: 320px"
            ${attributes}
          />
        `,
        imports: [name],
      },
      { inputs: { value: config('abc'), properties: PROPERTIES, ...inputs } }
    );

  test(`${selector}: an inline filter shows the bound value and follows it`, async ({ page }) => {
    const handle = await load(page, 'mode="inline"');
    const input = harness(page).getValueInputByIndex(0).locator;
    await expect(input).toHaveValue('abc');

    await handle.setInputs({ value: config('xyz'), properties: PROPERTIES });
    await expect(input).toHaveValue('xyz');
  });

  test(`${selector}: spaces can be typed into the value`, async ({ page }) => {
    const handle = await load(page, '[autoApplyDebounce]="0"');
    const filter = harness(page);
    await filter.open();
    const input = filter.getValueInputByIndex(0).locator;
    await input.focus();
    await page.keyboard.press('End');
    await page.keyboard.type(' d e');

    await expect(input).toHaveValue('abc d e');
    await filter.expectOpened();
    await expect
      .poll(async () => (await handle.getOutputLog())['value']?.at(-1))
      .toEqual(config('abc d e'));
  });

  test(`${selector}: opened by keyboard, cancel restores the applied value`, async ({ page }) => {
    const handle = await load(page, '[autoApply]="false"');
    const filter = harness(page);
    const input = filter.getValueInputByIndex(0).locator;
    const summary = page.locator(selector).getByRole('button').first();

    await summary.focus();
    await page.keyboard.press('Enter');
    await filter.expectOpened();
    await expect(input).toHaveValue('abc');

    await input.fill('changed');
    await filter.cancelButton().click();
    await filter.expectOpened(false);

    await summary.focus();
    await page.keyboard.press('Space');
    await expect(input).toHaveValue('abc');
    expect((await handle.getOutputLog())['value']).toBeUndefined();
  });

  test(`${selector}: buttons in the popover react to Enter`, async ({ page }) => {
    const handle = await load(page, '[autoApply]="false"');
    const filter = harness(page);
    await filter.open();
    await filter.getValueInputByIndex(0).locator.fill('new');
    await filter.applyButton().focus();
    await page.keyboard.press('Enter');

    await filter.expectOpened(false);
    await expectOutput(handle, 'value', [config('new')]);
  });

  test(`${selector}: Enter in the value closes the popover`, async ({ page }) => {
    await load(page, '');
    const filter = harness(page);
    await filter.open();
    await filter.getValueInputByIndex(0).locator.focus();
    await page.keyboard.press('Enter');
    await filter.expectOpened(false);
  });

  for (const state of ['readonly', 'disabled'] as const) {
    test(`${selector}: does not open while ${state}`, async ({ page }) => {
      await load(page, state);
      const filter = harness(page);
      const summary = page.locator(selector).getByRole('button').first();

      await summary.click({ force: true });
      await filter.expectOpened(false);
      if (state === 'readonly') {
        await summary.focus();
        await page.keyboard.press('Enter');
        await filter.expectOpened(false);
      }
    });
  }

  test(`${selector}: a headless filter opens at its anchor`, async ({ page }) => {
    await loadComponent(
      page,
      {
        template: `
          <button #anchor (click)="filter.show()">Filter</button>
          <${selector}
            #filter
            mode="headless"
            [anchor]="anchor"
            [popoverOptions]="{ placement: 'bottom-start', sizeConstraints: { width: '300px' } }"
            ${name === 'filterBuilder' ? '[properties]="inputs().properties"' : ''}
          />
        `,
        imports: [name],
      },
      { inputs: { properties: PROPERTIES } }
    );
    const filter = harness(page);
    await filter.expectOpened(false);
    await page.getByRole('button', { name: 'Filter' }).click();
    await filter.expectOpened();

    const popover = page.locator(`${selector} [popover]`);
    const anchorBox = (await page.getByRole('button', { name: 'Filter' }).boundingBox())!;
    await expect.poll(async () => (await popover.boundingBox())?.width).toBe(300);
    const box = (await popover.boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(anchorBox.y + anchorBox.height);
    expect(Math.abs(box.x - anchorBox.x)).toBeLessThanOrEqual(8);
  });
}
