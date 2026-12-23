import test, { expect } from '@playwright/test';
import { loadComponent } from '../helper/load-component';
import { useRtl } from '../helper/direction';
import { JigTooltipHarness } from '@awdlab/jig-playwright';
import { expectScreenshot } from '../helper/screenshot';
import { expectNoA11yViolations } from '../helper/axe';

test('keeps an author-set accessible name', async ({ page }) => {
  await loadComponent(page, {
    template: `<button class="page-center" aria-label="Export opportunities" [jigTooltip]="'Export to CSV'">⬇</button>`,
    imports: ['tooltip'],
  });

  const button = page.getByRole('button', { name: 'Export opportunities' });
  await expect(button).toHaveAttribute('aria-description', 'Export to CSV');

  await button.hover();
  await expect(page.getByRole('tooltip').first()).toBeVisible();
  await expect(button).toHaveAttribute('aria-label', 'Export opportunities');
});

test('base', async ({ page }, testInfo) => {
  const handle = await loadComponent(page, {
    template: `<button class="page-center" [jigTooltip]="'Hello World!'">Button</button>`,
    imports: ['tooltip'],
  });

  const tooltip = new JigTooltipHarness(page.getByRole('tooltip').first());
  const button = page.getByRole('button').first();
  await expectScreenshot(page, testInfo, 'closed');

  await test.step('hover', async () => {
    await button.hover();
    await tooltip.expectRendered();
    await tooltip.expectOpened();
    await expect(tooltip.content).toHaveText('Hello World!');
    await expectScreenshot(page, testInfo, 'hover');
  });

  await test.step('unhover', async () => {
    await page.mouse.move(0, 0);
    await tooltip.expectOpened(false);
  });

  await test.step('focus', async () => {
    await button.focus();
    await tooltip.expectOpened();
    await expectScreenshot(page, testInfo, 'focus');
  });

  await test.step('blur', async () => {
    await button.evaluate(b => (b as HTMLElement).blur());
    await tooltip.expectOpened(false);
  });
});

test('position change', async ({ page }, testInfo) => {
  const handle = await loadComponent(
    page,
    {
      template: `
        <button
          class="page-center"
          [jigTooltip]="'Hello World!'"
          [jigTooltipOptions]="inputs()"
          [jigTooltipShowDelay]="0"
        >
          Button
        </button>
      `,
      imports: ['tooltip'],
    },
    {
      inputs: { placement: 'left', offset: 4, showArrow: true },
    }
  );

  const tooltip = new JigTooltipHarness(page.getByRole('tooltip').first());
  const button = page.getByRole('button').first();
  await button.hover();
  await tooltip.expectRendered();
  await tooltip.expectOpened();

  const configurations = [
    { placement: 'left', offset: 8, showArrow: true },
    { placement: 'left', offset: 20, showArrow: false },
    { placement: 'left-start', offset: 15, showArrow: true },
    { placement: 'left-start', offset: 7, showArrow: false },
    { placement: 'left-end', offset: 12, showArrow: true },
    { placement: 'left-end', offset: 2, showArrow: false },
    { placement: 'top', offset: 5, showArrow: true },
    { placement: 'top', offset: 25, showArrow: false },
    { placement: 'top-start', offset: 10, showArrow: true },
    { placement: 'top-start', offset: 3, showArrow: false },
    { placement: 'top-end', offset: 18, showArrow: true },
    { placement: 'top-end', offset: 0, showArrow: false },
    { placement: 'right', offset: 6, showArrow: true },
    { placement: 'right', offset: 30, showArrow: false },
    { placement: 'right-start', offset: 14, showArrow: true },
    { placement: 'right-start', offset: 4, showArrow: false },
    { placement: 'right-end', offset: 11, showArrow: true },
    { placement: 'right-end', offset: 1, showArrow: false },
    { placement: 'bottom', offset: 9, showArrow: true },
    { placement: 'bottom', offset: 22, showArrow: false },
    { placement: 'bottom-start', offset: 13, showArrow: true },
    { placement: 'bottom-start', offset: 5, showArrow: false },
    { placement: 'bottom-end', offset: 16, showArrow: true },
    { placement: 'bottom-end', offset: 3, showArrow: false },
  ];

  for (const config of configurations) {
    await test.step(`Placement: ${config.placement}, Offset: ${config.offset}, Arrow: ${config.showArrow}`, async () => {
      await handle.setInputs(config);

      await expectScreenshot(
        page,
        testInfo,
        `${config.placement}-offset-${config.offset}-${config.showArrow ? 'with' : 'without'}-arrow`
      );
    });
  }
});

test('is never painted before it is positioned', async ({ page }) => {
  // Hold the floating-ui module back so the unpositioned window spans several frames.
  let held = false;
  await page.route(/\.js(\?|$)/, async route => {
    const response = await route.fetch();
    if ((await response.text()).includes('computePosition')) {
      held = true;
      await new Promise(resolve => setTimeout(resolve, 300));
    }
    await route.fulfill({ response });
  });

  await loadComponent(page, {
    template: `<button class="page-center" jigTooltip="Hello World!" [jigTooltipShowDelay]="0">Button</button>`,
    imports: ['tooltip'],
  });

  // Record the tooltip's place on every frame it is actually painted.
  await page.evaluate(() => {
    const frames: string[] = [];
    (window as any).__frames = frames;
    const sample = () => {
      const element = document.querySelector('jig-tooltip:popover-open');
      if (element && getComputedStyle(element).visibility !== 'hidden') {
        const box = element.getBoundingClientRect();
        frames.push(`${Math.round(box.x)},${Math.round(box.y)}`);
      }
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });

  await page.getByRole('button').focus();
  const frames = () => page.evaluate(() => (window as any).__frames as string[]);
  await expect
    .poll(async () => (await frames()).filter(f => f !== '0,0').length)
    .toBeGreaterThan(5);
  expect(held).toBe(true);
  expect(new Set(await frames()).size).toBe(1);
});

test('positioning on scroll', async ({ page }, testInfo) => {
  const handle = await loadComponent(page, {
    template: `
        <div style="height: calc(100vh + 30px); width: calc(100vw + 30px); position: relative;">
          <div id="toScreenshot" style="position: absolute; top: 50vh; left: 50vw; width: 200px; height: 200px;">
            <button
              style="margin: 50px;"
              [jigTooltip]="'Hello World!'"
              [jigTooltipShowDelay]="0"
              [jigTooltipHideDelay]="'1m'"
            >
              Button
            </button>
          </div>
        </div>
      `,
    imports: ['tooltip'],
  });

  const tooltip = new JigTooltipHarness(page.getByRole('tooltip').first());
  const button = page.getByRole('button').first();
  const toScreenshot = page.locator('#toScreenshot');
  await button.hover();
  await tooltip.expectRendered();
  await tooltip.expectOpened();

  // Scrolling re-rasterises the composited text: same geometry, glyph edges off by
  // up to 15% of a channel. The stock tolerance ignores that, and a tooltip that
  // actually moved still fails on its high-contrast edges.
  const afterScroll = { threshold: 0.2 };

  await test.step('not scrolled', async () => {
    await expectScreenshot(toScreenshot, testInfo);
  });

  await test.step('scrolled vertically', async () => {
    await page.evaluate(() => window.scrollTo(0, 25));
    await expectScreenshot(toScreenshot, testInfo, undefined, afterScroll);
  });

  await test.step('scrolled both', async () => {
    await page.evaluate(() => window.scrollTo(25, 25));
    await expectScreenshot(toScreenshot, testInfo, undefined, afterScroll);
  });

  await test.step('scrolled horizontally', async () => {
    await page.evaluate(() => window.scrollTo(25, 0));
    await expectScreenshot(toScreenshot, testInfo, undefined, afterScroll);
  });
});

test('accessibility (axe)', async ({ page }) => {
  await loadComponent(page, {
    template: `<button class="page-center" [jigTooltip]="'Hello World!'">Button</button>`,
    imports: ['tooltip'],
  });

  const tooltip = new JigTooltipHarness(page.getByRole('tooltip').first());
  const button = page.getByRole('button').first();

  // The tooltip surface only exists in the DOM once shown.
  await button.hover();
  await tooltip.expectRendered();
  await tooltip.expectOpened();

  await expectNoA11yViolations(page);
});

test('rtl', async ({ page }, testInfo) => {
  await useRtl(page);
  await loadComponent(page, {
    template: `<button class="page-center" [jigTooltip]="'Hello World!'">Button</button>`,
    imports: ['tooltip'],
  });
  await page.locator('button').hover();
  await expect(page.locator('jig-tooltip')).toBeVisible();
  await expectScreenshot(page, testInfo);
});

const DIALOG_TRIGGER_TEMPLATE = `
  <button jigTooltip="Opens the settings" (click)="dialog.open.set(true)">Settings</button>
  <jig-dialog #dialog title="Settings" [open]="false" [modal]="true" [closeButton]="false">
    <ng-template #content><button (click)="dialog.open.set(false)">Close</button></ng-template>
  </jig-dialog>
`;

test('stays closed when a dialog returns the focus after mouse use', async ({
  page,
  browserName,
}) => {
  test.skip(browserName === 'webkit', 'WebKit treats every returned focus as visible');
  await loadComponent(page, {
    template: DIALOG_TRIGGER_TEMPLATE,
    imports: ['tooltip', 'dialog'],
  });

  const settings = page.getByRole('button', { name: 'Settings' });
  const close = page.getByRole('button', { name: 'Close' });
  await settings.click();
  await close.click();
  await expect(close).toBeHidden();
  await expect(settings).toBeFocused();
  // Nothing signals a tooltip that does not open, so give it longer than the show delay.
  await page.waitForTimeout(800);
  await expect(page.getByRole('tooltip')).toBeHidden();
});

test('opens when a dialog returns the focus after keyboard use', async ({ page }) => {
  await loadComponent(page, {
    template: DIALOG_TRIGGER_TEMPLATE,
    imports: ['tooltip', 'dialog'],
  });

  const tooltip = new JigTooltipHarness(page.getByRole('tooltip').first());
  const settings = page.getByRole('button', { name: 'Settings' });
  const close = page.getByRole('button', { name: 'Close' });
  await page.keyboard.press('Tab');
  await expect(settings).toBeFocused();
  await tooltip.expectOpened();

  await page.keyboard.press('Enter');
  await expect(close).toBeFocused();
  await tooltip.expectOpened(false);

  await page.keyboard.press('Enter');
  await expect(settings).toBeFocused();
  await tooltip.expectOpened();
});

test('opens again after a modal dialog hid it during its hide delay', async ({ page }) => {
  await loadComponent(page, {
    template: DIALOG_TRIGGER_TEMPLATE.replace(
      'jigTooltip=',
      `[jigTooltipHideDelay]="'1m'" jigTooltip=`
    ),
    imports: ['tooltip', 'dialog'],
  });

  const tooltip = page.locator('jig-tooltip');
  const settings = page.getByRole('button', { name: 'Settings' });
  const close = page.getByRole('button', { name: 'Close' });
  await page.keyboard.press('Tab');
  await expect(tooltip).toBeVisible();

  await page.keyboard.press('Enter');
  await expect(close).toBeFocused();
  await expect(tooltip).toBeHidden();

  await page.keyboard.press('Enter');
  await expect(settings).toBeFocused();
  await expect(tooltip).toBeVisible();
});

test('opens on a clicked text input', async ({ page }) => {
  await loadComponent(page, {
    template: `<input class="page-center" jigTooltip="Hint" [jigTooltipShowOnHover]="false" />`,
    imports: ['tooltip'],
  });

  await page.getByRole('textbox').click();
  await new JigTooltipHarness(page.getByRole('tooltip').first()).expectOpened();
});
