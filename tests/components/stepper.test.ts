import test, { expect } from '../helper/test';
import { JigStepperHarness } from '@awdlab/jig-playwright';
import { loadComponent } from '../helper/load-component';
import { useRtl } from '../helper/direction';
import { expectNoA11yViolations } from '../helper/axe';
import { expectScreenshot } from '../helper/screenshot';

const TEMPLATE = `
  <jig-stepper [active]="inputs().active" [linear]="inputs().linear"
    (activeChange)="output('active', $event)">
    <jig-step [label]="'One'" [completed]="inputs().c0">
      <ng-template #content>Step one content</ng-template>
    </jig-step>
    <jig-step [label]="'Two'">
      <ng-template #content>Step two content</ng-template>
    </jig-step>
    <jig-step [label]="'Three'">
      <ng-template #content>Step three content</ng-template>
    </jig-step>
  </jig-stepper>
`;

test('non-linear: any step selectable', async ({ page }) => {
  await loadComponent(
    page,
    { template: TEMPLATE, imports: ['stepper', 'step'] },
    { inputs: { active: 0, linear: false, c0: false } }
  );

  const stepper = new JigStepperHarness(page.locator('jig-stepper'));
  await stepper.expectActive(0);
  await expect(page.getByText('Step one content')).toBeVisible();

  await stepper.selectStep(2);
  await stepper.expectActive(2);
  await expect(page.getByText('Step three content')).toBeVisible();
});

test('linear: unreachable steps are visually disabled (greyed) and un-dim when reachable', async ({
  page,
}) => {
  const handle = await loadComponent(
    page,
    { template: TEMPLATE, imports: ['stepper', 'step'] },
    { inputs: { active: 0, linear: true, c0: false } }
  );

  const stepper = new JigStepperHarness(page.locator('jig-stepper'));
  const opacity = (i: number) =>
    stepper.steps.nth(i).evaluate(el => getComputedStyle(el as HTMLElement).opacity);

  // Step 0 is active/reachable → full opacity; steps 1 & 2 are gated → dimmed.
  expect(await opacity(0)).toBe('1');
  expect(Number(await opacity(1))).toBeLessThan(1);
  expect(Number(await opacity(2))).toBeLessThan(1);
  await expect(stepper.steps.nth(1)).toHaveAttribute('aria-disabled', 'true');

  // Completing step 0 makes step 1 reachable → it un-dims; step 2 stays gated.
  await handle.setInputs({ c0: true });
  await expect(stepper.steps.nth(1)).not.toHaveAttribute('aria-disabled', 'true');
  expect(await opacity(1)).toBe('1');
  expect(Number(await opacity(2))).toBeLessThan(1);
});

test('linear: forward gated until completed', async ({ page }) => {
  const handle = await loadComponent(
    page,
    { template: TEMPLATE, imports: ['stepper', 'step'] },
    { inputs: { active: 0, linear: true, c0: false } }
  );

  const stepper = new JigStepperHarness(page.locator('jig-stepper'));
  await stepper.expectActive(0);

  // Step 2 is not reachable while step 0 is incomplete.
  await stepper.selectStep(2);
  await stepper.expectActive(0);

  // Complete step 0 → step 1 becomes reachable.
  await handle.setInputs({ c0: true });
  await stepper.selectStep(1);
  await stepper.expectActive(1);
});

test('linear: incomplete optional step does not block forward navigation', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: `
        <jig-stepper [linear]="true">
          <jig-step [label]="'One'" [completed]="true"><ng-template #content>One</ng-template></jig-step>
          <jig-step [label]="'Two'" [optional]="true"><ng-template #content>Two</ng-template></jig-step>
          <jig-step [label]="'Three'"><ng-template #content>Three</ng-template></jig-step>
        </jig-stepper>`,
      imports: ['stepper', 'step'],
    },
    { inputs: {} }
  );

  const stepper = new JigStepperHarness(page.locator('jig-stepper'));
  await stepper.expectActive(0);

  // Step 1 (index 1) is optional and incomplete — it must not gate reaching step 2 (index 2).
  await stepper.selectStep(2);
  await stepper.expectActive(2);
});

test('keyboard: arrow navigation skips a disabled step header', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: `
        <jig-stepper>
          <jig-step [label]="'A'"><ng-template #content>A</ng-template></jig-step>
          <jig-step [label]="'B'" [disabled]="true"><ng-template #content>B</ng-template></jig-step>
          <jig-step [label]="'C'"><ng-template #content>C</ng-template></jig-step>
        </jig-stepper>`,
      imports: ['stepper', 'step'],
    },
    { inputs: {} }
  );

  const stepper = new JigStepperHarness(page.locator('jig-stepper'));
  await stepper.steps.nth(0).focus();
  await page.keyboard.press('ArrowRight');

  // Disabled step B (index 1) must be skipped by arrow-key roving focus, landing on C (index 2).
  await expect(stepper.steps.nth(2)).toBeFocused();
  await expect(stepper.steps.nth(1)).not.toBeFocused();
});

test('disabled step not selectable', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: `
        <jig-stepper>
          <jig-step [label]="'A'"><ng-template #content>A</ng-template></jig-step>
          <jig-step [label]="'B'" [disabled]="true"><ng-template #content>B</ng-template></jig-step>
        </jig-stepper>`,
      imports: ['stepper', 'step'],
    },
    { inputs: {} }
  );
  const stepper = new JigStepperHarness(page.locator('jig-stepper'));
  await stepper.expectStepDisabled(1, true);
});

test('visual: active + completed markers', async ({ page }, testInfo) => {
  await loadComponent(
    page,
    { template: TEMPLATE, imports: ['stepper', 'step'] },
    { inputs: { active: 1, linear: false, c0: true } }
  );

  const stepper = new JigStepperHarness(page.locator('jig-stepper'));
  await stepper.expectActive(1);

  await expectScreenshot(page.locator('jig-stepper'), testInfo);
});

test('accessibility (axe)', async ({ page }) => {
  await loadComponent(
    page,
    { template: TEMPLATE, imports: ['stepper', 'step'] },
    { inputs: { active: 0 } }
  );
  await expectNoA11yViolations(page);
});

test('rtl', async ({ page }, testInfo) => {
  await useRtl(page);
  await loadComponent(
    page,
    { template: TEMPLATE, imports: ['stepper', 'step'] },
    { inputs: { active: 0, linear: false, c0: false } }
  );
  await expectScreenshot(page, testInfo);
});

test('lazy renders a step once it is opened, cache keeps it afterwards', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `
        <jig-stepper [lazy]="inputs().lazy" [cache]="inputs().cache">
          <jig-step label="One"><ng-template #content>First content</ng-template></jig-step>
          <jig-step label="Two"><ng-template #content>Second content</ng-template></jig-step>
        </jig-stepper>`,
      imports: ['stepper', 'step'],
    },
    { inputs: { lazy: true, cache: true } }
  );
  const stepper = new JigStepperHarness(page.locator('jig-stepper'));
  const first = page.getByText('First content');
  const second = page.getByText('Second content');
  await expect(second).toHaveCount(0);

  await stepper.selectStep(1);
  await expect(second).toBeVisible();
  await expect(first).toBeAttached();

  await handle.setInputs({ cache: false });
  await expect(first).toHaveCount(0);
  await handle.setInputs({ lazy: false });
  await expect(first).toBeAttached();
});
