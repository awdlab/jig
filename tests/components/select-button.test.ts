import test, { expect } from '@playwright/test';
import { JigSelectButtonHarness } from '@awdlab/jig-playwright';
import { expectNoA11yViolations } from '../helper/axe';
import { loadComponent } from '../helper/load-component';
import { useRtl } from '../helper/direction';
import { expectScreenshot } from '../helper/screenshot';

const options = `[
  { label: 'Option 1', value: 1 },
  { label: 'Option 2', value: 2 },
  { label: 'Option 3', value: 3 },
]`;

test('base', async ({ page }, testInfo) => {
  const handle = await loadComponent(
    page,
    {
      template: `<jig-select-button [options]="${options}" [value]="inputs().value" (valueChange)="output('value', $event)" />`,
      imports: ['selectButton'],
    },
    {
      inputs: {
        value: null,
      },
    }
  );

  const selectButton = new JigSelectButtonHarness(page.locator('jig-select-button'));
  await selectButton.expectButtonCount(3);
  await selectButton.expectNoneSelected();
  await expectScreenshot(page, testInfo, 'base');

  // Select first option
  await selectButton.clickButtonByIndex(0);
  await selectButton.expectSelected(0);
  await expectScreenshot(page, testInfo, 'selected-first');

  // Verify output event
  const outputs = await handle.getOutputLog();
  expect(outputs['value']).toEqual([1]);

  // Select second option
  await selectButton.clickButtonByIndex(1);
  await selectButton.expectSelected(1);
  await selectButton.getButtonByIndex(0).expectActive(false);

  const outputs2 = await handle.getOutputLog();
  expect(outputs2['value']).toEqual([1, 2]);
});

test('prevent unselect', async ({ page }, testInfo) => {
  const handle = await loadComponent(
    page,
    {
      template: `<jig-select-button [options]="${options}" [value]="inputs().value" (valueChange)="output('value', $event)" />`,
      imports: ['selectButton'],
    },
    {
      inputs: {
        value: 1,
      },
    }
  );

  const selectButton = new JigSelectButtonHarness(page.locator('jig-select-button'));
  await selectButton.expectSelected(0);

  // Click selected option — readonly prevents interaction
  await selectButton.clickButtonByIndex(0, true);
  await selectButton.expectSelected(0);

  // Verify no output emitted
  expect(await handle.getOutputLog()).toEqual({});
});

test('allow unselect', async ({ page }, testInfo) => {
  const handle = await loadComponent(
    page,
    {
      template: `<jig-select-button [options]="${options}" [value]="inputs().value" (valueChange)="output('value', $event)" [allowUnselect]="inputs().allowUnselect" />`,
      imports: ['selectButton'],
    },
    {
      inputs: {
        value: 1,
        allowUnselect: true,
      },
    }
  );

  const selectButton = new JigSelectButtonHarness(page.locator('jig-select-button'));
  await selectButton.expectSelected(0);

  // Clicking the selected option clears the value
  await selectButton.clickButtonByIndex(0);
  await selectButton.getButtonByIndex(0).expectActive(false);

  // Select another option
  await selectButton.clickButtonByIndex(1);
  await selectButton.expectSelected(1);

  const outputs = await handle.getOutputLog();
  expect(outputs['value']).toEqual([null, 2]);
});

test('states', async ({ page }, testInfo) => {
  const handle = await loadComponent(
    page,
    {
      template: `<jig-select-button
        [options]="${options}"
        [value]="inputs().value"
        [disabled]="inputs().disabled"
        [readonly]="inputs().readonly"
        [invalid]="inputs().invalid"
        [touched]="inputs().touched"
        (valueChange)="output('value', $event)"
      />`,
      imports: ['selectButton'],
    },
    {
      inputs: {
        value: 1,
        disabled: false,
        readonly: false,
        invalid: false,
        touched: false,
      },
    }
  );

  const selectButton = new JigSelectButtonHarness(page.locator('jig-select-button'));

  // Disabled state
  await handle.setInputs({ disabled: true });
  await selectButton.expectDisabled(true);
  await expectScreenshot(page, testInfo, 'disabled');

  // Try click while disabled — should not work
  await selectButton.clickButtonByIndex(1, true);
  expect(await handle.getOutputLog()).toEqual({});

  // Readonly state
  await handle.setInputs({ disabled: false, readonly: true });
  await expectScreenshot(page, testInfo, 'readonly');

  // Try click while readonly — should not work
  await selectButton.clickButtonByIndex(1, true);
  expect(await handle.getOutputLog()).toEqual({});

  // Invalid state — touch the control so invalidOn='touched' surfaces it.
  await handle.setInputs({ readonly: false, invalid: true, touched: true });
  await expectScreenshot(page, testInfo, 'invalid');
});

test('value updates via input', async ({ page }, testInfo) => {
  const handle = await loadComponent(
    page,
    {
      template: `<jig-select-button [options]="${options}" [value]="inputs().value" (valueChange)="output('value', $event)" />`,
      imports: ['selectButton'],
    },
    {
      inputs: {
        value: null,
      },
    }
  );

  const selectButton = new JigSelectButtonHarness(page.locator('jig-select-button'));
  await selectButton.expectNoneSelected();

  // Set value programmatically
  await handle.setInputs({ value: 2 });
  await selectButton.expectSelected(1);

  // Change to different value
  await handle.setInputs({ value: 3 });
  await selectButton.expectSelected(2);
  await selectButton.getButtonByIndex(1).expectActive(false);

  // No output emitted for programmatic changes
  expect(await handle.getOutputLog()).toEqual({});
});

test('accessibility (axe)', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: `<jig-select-button [label]="'Choose an option'" [options]="${options}" [value]="inputs().value" />`,
      imports: ['selectButton'],
    },
    {
      inputs: {
        value: 1,
      },
    }
  );

  await expectNoA11yViolations(page);
});

test('rtl', async ({ page }, testInfo) => {
  await useRtl(page);
  await loadComponent(
    page,
    {
      template: `<jig-select-button [options]="${options}" [value]="inputs().value" />`,
      imports: ['selectButton'],
    },
    { inputs: { value: 2 } }
  );
  await expectScreenshot(page, testInfo);
});

test('rtl keyboard: roving focus follows the inline axis', async ({ page }) => {
  await useRtl(page);
  await loadComponent(
    page,
    {
      template: `<jig-select-button [options]="${options}" [value]="inputs().value" />`,
      imports: ['selectButton'],
    },
    { inputs: { value: null } }
  );

  const buttons = page.locator('jig-select-button button');
  await buttons.nth(0).focus();
  await expect(buttons.nth(0)).toBeFocused();

  // The group is laid out along the inline axis, so ArrowLeft advances in RTL.
  await page.keyboard.press('ArrowLeft');
  await expect(buttons.nth(1)).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(buttons.nth(2)).toBeFocused();

  await page.keyboard.press('ArrowRight');
  await expect(buttons.nth(1)).toBeFocused();

  // Home/End are index-based, so they are unaffected by direction.
  await page.keyboard.press('Home');
  await expect(buttons.nth(0)).toBeFocused();
  await page.keyboard.press('End');
  await expect(buttons.nth(2)).toBeFocused();
});

test('the tab stop follows the selected option', async ({ page }) => {
  await loadComponent(page, {
    template: `<button>before</button><jig-select-button [options]="${options}" [value]="2" />`,
    imports: ['selectButton'],
  });

  await page.getByRole('button', { name: 'before' }).focus();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('radio', { name: 'Option 2' })).toBeFocused();
});

test('arrow keys select as they move focus', async ({ page }) => {
  await loadComponent(page, {
    template: `<jig-select-button [options]="${options}" [value]="1" />`,
    imports: ['selectButton'],
  });

  await page.getByRole('radio', { name: 'Option 1' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: 'Option 2' })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: 'Option 3' })).toBeFocused();
  await expect(page.getByRole('radio', { name: 'Option 3' })).toBeChecked();
});

test('allowUnselect exposes pressed buttons and arrow keys only move focus', async ({ page }) => {
  await loadComponent(page, {
    template: `<jig-select-button label="View" allowUnselect [options]="${options}" [value]="1" />`,
    imports: ['selectButton'],
  });

  const first = page.getByRole('button', { name: 'Option 1' });
  const second = page.getByRole('button', { name: 'Option 2' });
  await expect(page.getByRole('group', { name: 'View' })).toBeVisible();
  await first.focus();
  await page.keyboard.press('ArrowRight');
  await expect(second).toBeFocused();
  await expect(first).toHaveAttribute('aria-pressed', 'true');
  await expect(second).toHaveAttribute('aria-pressed', 'false');
  await expectNoA11yViolations(page);
});
