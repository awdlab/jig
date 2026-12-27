import test, { expect } from '../helper/test';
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

test('keeps the control height on one line and grows with a wrapping label', async ({ page }) => {
  await loadComponent(page, {
    template: `
      <div style="display: flex; height: 100px">
        <button jigButton>Send</button>
        <div style="width: 100px"><button jigButton>Send the invitation again</button></div>
      </div>`,
    imports: ['button'],
  });
  const oneLine = page.getByRole('button', { name: 'Send', exact: true });
  const wrapping = page.getByRole('button', { name: 'Send the invitation again' });

  await expect(oneLine).toHaveCSS('height', '34px');
  const heights = await wrapping.evaluate(el => {
    const text = document.createRange();
    text.selectNodeContents(el);
    return { button: el.clientHeight, text: text.getBoundingClientRect().height };
  });
  expect(heights.text).toBeGreaterThan(34);
  expect(heights.button).toBeGreaterThanOrEqual(heights.text);
});

test('loading marks the button as busy', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `<button jigButton [jigButtonLoading]="inputs().loading">Save</button>`,
      imports: ['button'],
    },
    { inputs: { loading: true } }
  );
  const button = page.getByRole('button', { name: 'Save' });
  await expect(button).toHaveAttribute('aria-busy', 'true');

  await handle.setInputs({ loading: false });
  await expect(button).not.toHaveAttribute('aria-busy');
});
