import test, { expect } from '@playwright/test';
import { loadComponent } from '../helper/load-component';
import { expectNoA11yViolations } from '../helper/axe';
import { JigInputFieldHarness, JigTimeInputHarness } from '@awdlab/jig-playwright';

const IO = `(valueChange)="output('value', $event)" [value]="inputs().value"`;

test.describe('masked', () => {
  test('shows the value and emits a typed time', async ({ page }) => {
    const handle = await loadComponent(
      page,
      { template: `<jig-time-input [native]="'never'" ${IO} />`, imports: ['timeInput'] },
      { inputs: { value: '09:30' } }
    );
    const time = new JigTimeInputHarness(page.locator('jig-time-input'));
    await time.expectNative(false);
    await time.mask.expectText('09:30');

    await time.mask.press('Home');
    await time.mask.pressSequentially('17');
    await expect.poll(() => handle.getOutputLog()).toEqual({ value: ['17:30'] });
    await time.mask.pressSequentially('45');
    await expect.poll(() => handle.getOutputLog()).toEqual({ value: ['17:30', '17:45'] });
  });

  test('shows a 12-hour format but keeps the value in 24-hour form', async ({ page }) => {
    const handle = await loadComponent(
      page,
      {
        template: `<jig-time-input [native]="'never'" [format]="'hh:mm a'" ${IO} />`,
        imports: ['timeInput'],
      },
      { inputs: { value: '21:05' } }
    );
    const time = new JigTimeInputHarness(page.locator('jig-time-input'));
    await time.mask.expectText('09:05 PM');

    await time.mask.press('End');
    await time.mask.press('ArrowDown');
    await expect.poll(() => handle.getOutputLog()).toEqual({ value: ['09:05'] });
  });

  test('adds seconds with showSeconds', async ({ page }) => {
    await loadComponent(
      page,
      {
        template: `<jig-time-input [native]="'never'" [showSeconds]="true" ${IO} />`,
        imports: ['timeInput'],
      },
      { inputs: { value: '09:30:15' } }
    );
    const time = new JigTimeInputHarness(page.locator('jig-time-input'));
    await time.mask.expectText('09:30:15');
  });

  test('clamps a typed time to max', async ({ page }) => {
    const handle = await loadComponent(
      page,
      {
        template: `<jig-time-input [native]="'never'" [min]="'08:00'" [max]="'18:00'" ${IO} />`,
        imports: ['timeInput'],
      },
      { inputs: { value: null } }
    );
    const time = new JigTimeInputHarness(page.locator('jig-time-input'));
    await time.mask.pressSequentially('2030');

    await expect.poll(() => handle.getOutputLog()).toEqual({ value: ['18:00'] });
    await time.mask.expectText('18:00');
  });
});

test.describe('native', () => {
  test('renders input[type=time] and emits the picked time', async ({ page }) => {
    const handle = await loadComponent(
      page,
      { template: `<jig-time-input [native]="'always'" ${IO} />`, imports: ['timeInput'] },
      { inputs: { value: '09:30' } }
    );
    const time = new JigTimeInputHarness(page.locator('jig-time-input'));
    await time.expectNative();
    await time.native.expectValue('09:30');

    await time.native.fill('18:45');
    await expect.poll(() => handle.getOutputLog()).toEqual({ value: ['18:45'] });
  });

  test('maps showSeconds and the bounds to the native attributes', async ({ page }) => {
    await loadComponent(
      page,
      {
        template: `<jig-time-input [native]="'always'" [showSeconds]="true" [min]="'08:00'" [max]="'18:00:30'" ${IO} />`,
        imports: ['timeInput'],
      },
      { inputs: { value: '09:30:15' } }
    );
    const time = new JigTimeInputHarness(page.locator('jig-time-input'));
    await time.native.expectValue('09:30:15');
    await expect(time.native.locator).toHaveAttribute('step', '1');
    await expect(time.native.locator).toHaveAttribute('min', '08:00:00');
    await expect(time.native.locator).toHaveAttribute('max', '18:00:30');
  });

  test('clamps a picked time to the bounds', async ({ page }) => {
    const handle = await loadComponent(
      page,
      {
        template: `<jig-time-input [native]="'always'" [min]="'08:00'" ${IO} />`,
        imports: ['timeInput'],
      },
      { inputs: { value: '09:30' } }
    );
    const time = new JigTimeInputHarness(page.locator('jig-time-input'));
    await time.native.fill('06:15');

    await expect.poll(() => handle.getOutputLog()).toEqual({ value: ['08:00'] });
    await time.native.expectValue('08:00');
  });

  test('keeps the field label floated while empty', async ({ page }) => {
    await loadComponent(
      page,
      {
        template: `<jig-input-field [label]="'Start'"><jig-time-input [native]="'always'" /></jig-input-field>`,
        imports: ['timeInput', 'inputField'],
      },
      { inputs: {} }
    );
    const field = new JigInputFieldHarness(page.locator('jig-input-field'));
    await field.expectFilled();
  });
});

test('switching to native keeps the value and focus', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `<jig-time-input [native]="inputs().native" [label]="'Start'" ${IO} />`,
      imports: ['timeInput'],
    },
    { inputs: { value: '09:30', native: 'never' } }
  );
  const time = new JigTimeInputHarness(page.locator('jig-time-input'));
  await time.mask.focus();

  await handle.setInputs({ value: '09:30', native: 'always' });

  await time.expectNative();
  await time.native.expectValue('09:30');
  await expect(time.native.locator).toBeFocused();
});

test.describe('touch', () => {
  test.use({ hasTouch: true, isMobile: true });

  test('auto uses the native picker after the first render', async ({ page }) => {
    await loadComponent(page, { template: `<jig-time-input />`, imports: ['timeInput'] });
    const time = new JigTimeInputHarness(page.locator('jig-time-input'));
    await time.expectNative();
  });
});

for (const native of ['never', 'always']) {
  test(`${native}: label, description, required and touched-invalid`, async ({ page }) => {
    await loadComponent(
      page,
      {
        template: `
          <jig-input-field [label]="'Start'">
            <jig-time-input [native]="'${native}'" [inputId]="'start'" [describedBy]="'start-hint'" ngModel required />
          </jig-input-field>
          <p id="start-hint">Office hours</p>
          <button>elsewhere</button>`,
        imports: ['timeInput', 'inputField', 'forms'],
      },
      { inputs: {} }
    );
    const time = new JigTimeInputHarness(page.locator('jig-time-input'));
    const input = page.locator('#start');
    await expect(page.getByLabel('Start')).toHaveAttribute('id', 'start');
    await expect(input).toHaveAttribute('aria-describedby', 'start-hint');
    await time.expectRequired();
    await time.expectInvalid(false);

    await input.focus();
    await page.getByRole('button', { name: 'elsewhere' }).focus();
    await time.expectInvalid();
    await expectNoA11yViolations(page);
  });

  test(`${native}: disabled and readonly reach the field`, async ({ page }) => {
    const handle = await loadComponent(
      page,
      {
        template: `<jig-time-input [native]="'${native}'" [label]="'Start'" [disabled]="inputs().disabled" [readonly]="inputs().readonly" />`,
        imports: ['timeInput'],
      },
      { inputs: { disabled: true, readonly: false } }
    );
    const time = new JigTimeInputHarness(page.locator('jig-time-input'));
    await time.expectDisabled();
    await handle.setInputs({ disabled: false, readonly: true });
    await time.expectReadonly();
  });
}
