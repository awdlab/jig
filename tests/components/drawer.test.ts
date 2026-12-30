import test, { expect } from '../helper/test';
import { JigDrawerHarness } from '@awdlab/jig-playwright';

import { expectOutput, loadComponent } from '../helper/load-component';
import { useRtl } from '../helper/direction';
import { expectNoA11yViolations } from '../helper/axe';
import { expectScreenshot } from '../helper/screenshot';

const MODEL_TEMPLATE = `
  <jig-drawer
    [open]="inputs().open"
    [modal]="inputs().modal"
    [header]="inputs().header"
    [position]="inputs().position"
    [closeBy]="'any'"
    (openChange)="output('open', $event)"
    (closed)="output('closed', true)"
  >
    Drawer body
  </jig-drawer>
`;

test('modal drawer is a labelled dialog with aria-modal', async ({ page }) => {
  const handle = await loadComponent(
    page,
    { template: MODEL_TEMPLATE, imports: ['drawer'] },
    {
      inputs: { open: true, modal: true, header: 'Filters', position: 'start' },
    }
  );

  const drawer = new JigDrawerHarness(page.locator('jig-drawer'));
  await drawer.expectOpened();
  await drawer.expectModal();
  await drawer.expectPosition('start');
  await expect(drawer.headerText).toHaveText('Filters');

  const labelId = await drawer.locator.getAttribute('aria-labelledby');
  expect(labelId).toBeTruthy();
  await expect(page.locator(`#${labelId}`)).toHaveText('Filters');

  // handle referenced so the fixture stays alive for the assertions above.
  expect(handle).toBeTruthy();
});

test('non-modal drawer is a complementary landmark without aria-modal', async ({ page }) => {
  await loadComponent(
    page,
    { template: MODEL_TEMPLATE, imports: ['drawer'] },
    {
      inputs: { open: true, modal: false, header: 'Filters', position: 'start' },
    }
  );

  const drawer = new JigDrawerHarness(page.locator('jig-drawer'));
  await drawer.expectModal(false);
  await expect(drawer.locator).not.toHaveAttribute('aria-modal', /.*/);
});

test('opens/closes via the open model and emits closed', async ({ page }) => {
  const handle = await loadComponent(
    page,
    { template: MODEL_TEMPLATE, imports: ['drawer'] },
    {
      inputs: { open: false, modal: false, header: 'Filters', position: 'start' },
    }
  );

  const drawer = page.locator('jig-drawer');
  await expect(drawer).toBeHidden();

  await handle.setInputs({ open: true, modal: false, header: 'Filters', position: 'start' });
  await expect(drawer).toBeVisible();

  await handle.setInputs({ open: false, modal: false, header: 'Filters', position: 'start' });
  await expect(drawer).toBeHidden();
  await expectOutput(handle, 'closed', [true]);
});

test('position is reflected on the host', async ({ page }) => {
  const handle = await loadComponent(
    page,
    { template: MODEL_TEMPLATE, imports: ['drawer'] },
    {
      inputs: { open: true, modal: true, header: 'Filters', position: 'end' },
    }
  );

  await expect(page.locator('jig-drawer')).toHaveAttribute('data-position', 'end');

  await handle.setInputs({ open: true, modal: true, header: 'Filters', position: 'bottom' });
  await expect(page.locator('jig-drawer')).toHaveAttribute('data-position', 'bottom');
});

test('modal drawer traps focus and restores focus to the opener on Escape', async ({ page }) => {
  const handle = await loadComponent(page, {
    template: `
        <button id="opener" (click)="drawer.show()">Open drawer</button>
        <jig-drawer
          #drawer
          [modal]="true"
          [closeBy]="'any'"
          (openChange)="output('open', $event)"
          (closed)="output('closed', true)"
        >
          <button id="first-btn">First</button>
          <button id="last-btn">Last</button>
        </jig-drawer>
      `,
    imports: ['drawer'],
  });

  const opener = page.locator('#opener');
  const drawer = page.locator('jig-drawer');

  // Whether DOM focus currently rests inside the drawer. Asserted against the
  // trap's contract (containment) rather than a specific element, since the
  // drawer also renders its own header close button as a focusable child.
  const focusInDrawer = () => page.evaluate(() => !!document.activeElement?.closest('jig-drawer'));

  await opener.click();
  await expect(drawer).toBeVisible();

  // Focus moved off the opener and into the drawer.
  await expect.poll(focusInDrawer).toBe(true);
  await expect(opener).not.toBeFocused();

  // Tab / Shift+Tab keep focus trapped inside the drawer — it never escapes to
  // the opener or the document body behind the modal.
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press('Tab');
    expect(await focusInDrawer()).toBe(true);
  }
  await page.keyboard.press('Shift+Tab');
  expect(await focusInDrawer()).toBe(true);

  // Escape closes the drawer (popover auto-dismiss) and restores the opener.
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
  await expectOutput(handle, 'open', [true, false]);
  await expect(opener).toBeFocused();
});

test('accessibility (axe)', async ({ page }) => {
  await loadComponent(
    page,
    { template: MODEL_TEMPLATE, imports: ['drawer'] },
    { inputs: { open: true, modal: true, header: 'Filters', position: 'start' } }
  );
  await expect(page.locator('jig-drawer')).toBeVisible();
  await expectNoA11yViolations(page);
});

test('visual', async ({ page }, testInfo) => {
  const handle = await loadComponent(
    page,
    { template: MODEL_TEMPLATE, imports: ['drawer'] },
    { inputs: { open: true, modal: true, header: 'Filters', position: 'start' } }
  );

  await test.step('start', async () => {
    await expect(page.locator('jig-drawer')).toBeVisible();
    await expectScreenshot(page, testInfo, 'start');
  });

  await test.step('end', async () => {
    await handle.setInputs({ open: true, modal: true, header: 'Filters', position: 'end' });
    await expectScreenshot(page, testInfo, 'end');
  });
});

test('rtl', async ({ page }, testInfo) => {
  await useRtl(page);
  await loadComponent(
    page,
    { template: MODEL_TEMPLATE, imports: ['drawer'] },
    {
      inputs: { open: true, modal: true, header: 'Filters', position: 'start' },
    }
  );
  await expectScreenshot(page, testInfo);
});

test('the drawer draws no popover frame of its own', async ({ page }) => {
  await loadComponent(
    page,
    { template: MODEL_TEMPLATE, imports: ['drawer'] },
    { inputs: { open: true, modal: true, header: 'Filters', position: 'start' } }
  );

  const drawer = page.locator('jig-drawer');
  await expect(drawer).toBeVisible();
  await expect(drawer).toHaveCSS('border-top-width', '0px');
});

test('size sets the width, and the height of a top drawer', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `<jig-drawer header="Drawer" [open]="true" size="220px" [position]="inputs().position">Content</jig-drawer>`,
      imports: ['drawer'],
    },
    { inputs: { position: 'start' } }
  );
  await expect(page.locator('jig-drawer')).toHaveCSS('width', '220px');
  await handle.setInputs({ position: 'top' });
  await expect(page.locator('jig-drawer')).toHaveCSS('height', '220px');
});

test('lazy and cache decide when the content is rendered, closing comes before closed', async ({
  page,
}) => {
  const handle = await loadComponent(
    page,
    {
      template: `
        <jig-drawer
          header="Drawer"
          [lazy]="true"
          [cache]="inputs().cache"
          [open]="inputs().open"
          (closing)="output('log', 'closing')"
          (closed)="output('log', 'closed')"
        ><ng-template #content><p>Content</p></ng-template></jig-drawer>`,
      imports: ['drawer'],
    },
    { inputs: { open: false, cache: true } }
  );
  const content = page.getByText('Content');
  await expect(content).toHaveCount(0);

  await handle.setInputs({ open: true });
  await expect(content).toBeVisible();
  await handle.setInputs({ open: false });
  await expectOutput(handle, 'log', ['closing', 'closed']);
  await expect(content).toHaveCount(1);

  await handle.setInputs({ cache: false });
  await expect(content).toHaveCount(0);
});

test.describe('fullscreen and size', () => {
  const PHONE = { width: 375, height: 667 };
  const TEMPLATE = `
    <jig-drawer
      header="Sheet"
      [open]="true"
      [position]="inputs().position"
      [size]="inputs().size"
      [fullscreen]="inputs().fullscreen"
    ><div [style.height.px]="inputs().contentHeight">Content</div></jig-drawer>`;
  const INPUTS = { position: 'bottom', size: '200px', fullscreen: 'auto', contentHeight: 100 };

  test('auto fills the screen only on a phone, false never and true always', async ({ page }) => {
    await page.setViewportSize(PHONE);
    const handle = await loadComponent(
      page,
      { template: TEMPLATE, imports: ['drawer'] },
      { inputs: INPUTS }
    );
    const drawer = page.locator('jig-drawer');
    await expect(drawer).toHaveCSS('height', '667px');

    await handle.setInputs({ ...INPUTS, fullscreen: false });
    await expect(drawer).toHaveCSS('height', '200px');
    await expect(drawer).toHaveCSS('bottom', '0px');

    await page.setViewportSize({ width: 1000, height: 800 });
    await handle.setInputs(INPUTS);
    await expect(drawer).toHaveCSS('height', '200px');

    await handle.setInputs({ ...INPUTS, fullscreen: true });
    await expect(drawer).toHaveCSS('height', '800px');
  });

  test('size auto follows the content up to a maximum and stays at its edge', async ({ page }) => {
    await page.setViewportSize(PHONE);
    const auto = { ...INPUTS, size: 'auto', fullscreen: false };
    const handle = await loadComponent(
      page,
      { template: TEMPLATE, imports: ['drawer'] },
      { inputs: auto }
    );
    const drawer = page.locator('jig-drawer');
    const box = () =>
      drawer.evaluate((el: HTMLElement) => ({
        top: el.offsetTop,
        bottom: el.offsetTop + el.offsetHeight,
        height: el.offsetHeight,
      }));

    const short = await box();
    expect(short.height).toBeGreaterThan(100);
    expect(short.height).toBeLessThan(300);
    expect(short.bottom).toBe(PHONE.height);

    await handle.setInputs({ ...auto, contentHeight: 150 });
    await expect.poll(async () => (await box()).height).toBe(short.height + 50);

    await handle.setInputs({ ...auto, position: 'top' });
    await expect.poll(box).toEqual({ top: 0, bottom: short.height, height: short.height });

    await handle.setInputs({ ...auto, contentHeight: 2000 });
    await expect.poll(async () => (await box()).height).toBe(Math.round(PHONE.height * 0.9));
    expect((await box()).bottom).toBe(PHONE.height);
    expect(await drawer.evaluate(el => el.scrollHeight > el.clientHeight)).toBe(true);

    await handle.setInputs({ ...auto, contentHeight: 2000, fullscreen: true });
    await expect(drawer).toHaveCSS('height', '667px');
  });
});
