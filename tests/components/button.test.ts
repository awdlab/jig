import test, { expect } from '@playwright/test';
import { JigButtonHarness } from '@awdlab/jig-playwright';
import { loadComponent } from '../helper/load-component';
import { useRtl } from '../helper/direction';
import { expectNoA11yViolations } from '../helper/axe';
import { expectScreenshot } from '../helper/screenshot';

test('applies the root theme class and emits clicks', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `<button jigButton (click)="output('clicked', 'hit')">Click Me</button>`,
      imports: ['button'],
    },
    { inputs: {} }
  );

  const button = new JigButtonHarness(page.locator('button[jigButton]'));
  await expect(button.locator).toHaveClass(new RegExp(button.classes.root.slice(1)));
  await button.expectText('Click Me');

  await button.click();
  await button.click();

  const outputs = await handle.getOutputLog();
  expect(outputs['clicked']).toEqual(['hit', 'hit']);
});

test('toggles kind theme classes reactively', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `<button jigButton [kind]="inputs().kind">Kinded</button>`,
      imports: ['button'],
    },
    { inputs: { kind: 'secondary' } }
  );

  const button = page.locator('button[jigButton]');
  await expect(button).toHaveClass(/jig-button-kind-secondary/);
  await expect(button).not.toHaveClass(/jig-button-kind-icon/);

  // Switching the kind removes the previous kind class and adds the new one.
  await handle.setInputs({ kind: 'icon' });
  await expect(button).toHaveClass(/jig-button-kind-icon/);
  await expect(button).not.toHaveClass(/jig-button-kind-secondary/);
});

test('disabled button does not fire clicks', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `<button jigButton kind="primary" [disabled]="inputs().disabled" (click)="output('clicked', true)">Disabled</button>`,
      imports: ['button'],
    },
    { inputs: { disabled: true } }
  );

  const button = new JigButtonHarness(page.locator('button[jigButton]'));
  await button.expectDisabled();

  // The disabled button carries a muted background distinct from its enabled state.
  const disabledBg = await button.locator.evaluate(el => getComputedStyle(el).backgroundColor);

  // Force the click past pointer-events; the disabled button must still not fire.
  await button.click({ force: true });
  expect(await handle.getOutputLog()).toEqual({});

  // Re-enabling restores click behaviour.
  await handle.setInputs({ disabled: false });
  await button.expectDisabled(false);
  await expect
    .poll(async () => button.locator.evaluate(el => getComputedStyle(el).backgroundColor))
    .not.toBe(disabledBg);
  await button.click();
  expect((await handle.getOutputLog())['clicked']).toEqual([true]);
});

test('loading shows a spinner without changing the width or the name', async ({
  page,
}, testInfo) => {
  const handle = await loadComponent(
    page,
    {
      template: `
        <button jigButton kind="primary" [jigButtonLoading]="inputs().loading">Save</button>
        <button jigButton kind="secondary" [jigButtonLoading]="inputs().loading"><span>Save</span></button>
        <button jigButton kind="primary" disabled [jigButtonLoading]="inputs().loading">Save</button>
        <button jigButton kind="link" [jigButtonLoading]="inputs().loading">Save</button>`,
      imports: ['button'],
    },
    { inputs: { loading: false } }
  );
  const buttons = page.getByRole('button', { name: 'Save' });
  const widths = () =>
    buttons.evaluateAll(all => all.map(button => button.getBoundingClientRect().width));
  const before = await widths();

  await handle.setInputs({ loading: true });
  await expect(buttons).toHaveCount(4);
  await expect(buttons.first()).toHaveAttribute('aria-busy', 'true');
  expect(await widths()).toEqual(before);
  await expectScreenshot(page, testInfo);

  const duration = () =>
    buttons.first().evaluate(button => getComputedStyle(button, '::after').animationDuration);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect.poll(duration).toBe('1s');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(duration).toBe('6s');
});

test('directive works on anchor elements', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: `<a jigButton href="#link">Link Button</a>`,
      imports: ['button'],
    },
    { inputs: {} }
  );

  const anchor = page.locator('a[jigButton]');
  await expect(anchor).toHaveClass(/jig-button-root/);
  await expect(anchor).toHaveAttribute('href', '#link');
});

test('accessibility (axe)', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: `<button jigButton [kind]="inputs().kind">Save changes</button>`,
      imports: ['button'],
    },
    { inputs: { kind: 'primary' } }
  );
  await expectNoA11yViolations(page);
});

test('visual', async ({ page }, testInfo) => {
  await loadComponent(
    page,
    {
      template: `
        <div class="page-center flex flex-col gap-2">
          @for (kind of inputs().kinds; track $index) {
            <div class="flex items-center gap-2">
              <button jigButton [kind]="kind">{{ kind }}</button>
              <button jigButton [kind]="kind" disabled>disabled</button>
            </div>
          }
        </div>
      `,
      imports: ['button'],
    },
    { inputs: { kinds: ['primary', 'secondary', 'text', 'link'] } }
  );

  await expectScreenshot(page, testInfo, 'kinds');
});

test('rtl', async ({ page }, testInfo) => {
  await useRtl(page);
  await loadComponent(
    page,
    {
      template: `<button jigButton (click)="output('clicked', 'hit')">Click Me</button>`,
      imports: ['button'],
    },
    { inputs: {} }
  );
  await expectScreenshot(page, testInfo);
});
