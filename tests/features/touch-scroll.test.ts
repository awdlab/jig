import test, { expect, type Locator, type Page } from '@playwright/test';

import {
  JigNumberInputHarness,
  JigRadioGroupHarness,
  JigSliderHarness,
} from '@awdlab/jig-playwright';

import { loadComponent } from '../helper/load-component';

test.use({ hasTouch: true, viewport: { width: 400, height: 600 } });

const CONTROLS = {
  radio: {
    template: `
      <jig-radio-group value="a" (valueChange)="output('value', $event)">
        <jig-radio value="a">A</jig-radio>
        <jig-radio value="b">B</jig-radio>
      </jig-radio-group>`,
    imports: ['radioGroup', 'radio'],
    target: (page: Page) =>
      new JigRadioGroupHarness(page.locator('jig-radio-group')).getRadioByIndex(1).locator,
  },
  'slider track': {
    template: `<jig-slider style="width: 300px" [value]="10" (valueChange)="output('value', $event)" (valueCommitted)="output('value', $event)" />`,
    imports: ['slider'],
    target: (page: Page) => new JigSliderHarness(page.locator('jig-slider')).track,
  },
  'spin button': {
    template: `<jig-input-field><input jigNumberInput [value]="5" (valueChange)="output('value', $event)" /><jig-spin-buttons /></jig-input-field>`,
    imports: ['inputField', 'numberInput', 'spinButtons'],
    target: (page: Page) =>
      new JigNumberInputHarness(page.locator('input[jignumberinput]')).spinButtons.increment
        .locator,
  },
  'mask input': {
    template: `<jig-mask-input mask="time" (focusin)="output('value', 'focused')" />`,
    imports: ['maskInput'],
    target: (page: Page) => page.locator('jig-mask-input [role="spinbutton"]').first(),
  },
} as const;

/** Swipes from the middle of `target` with real touches, so the browser decides whether to scroll. */
async function touchSwipe(
  page: Page,
  target: Locator,
  direction: { x: number; y: number }
): Promise<void> {
  const box = (await target.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let offset = 10; offset <= 150; offset += 10) {
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: x + direction.x * offset, y: y + direction.y * offset }],
    });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

for (const [name, { template, imports, target }] of Object.entries(CONTROLS)) {
  test(`${name}: a swipe scrolls the page, a tap operates the control`, async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== 'chromium', 'real touch gestures need CDP');
    const handle = await loadComponent(page, {
      template: `
        <div style="width: 360px; height: 500px; overflow: auto">
          <div style="padding: 300px 20px 1500px">${template}</div>
        </div>`,
      imports: [...imports],
    });
    const element = target(page);

    const top = (await element.boundingBox())!.y;

    await touchSwipe(page, element, { x: 0, y: -1 });
    await expect.poll(async () => (await element.boundingBox())!.y).toBeLessThan(top - 50);
    expect((await handle.getOutputLog())['value']).toBeUndefined();

    await element.tap();
    await expect.poll(async () => (await handle.getOutputLog())['value']).toBeDefined();
  });
}

test('a sideways swipe drags the slider', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'real touch gestures need CDP');
  await loadComponent(page, {
    template: `<jig-slider style="width: 340px" [value]="10" />`,
    imports: ['slider'],
  });
  const slider = new JigSliderHarness(page.locator('jig-slider'));

  await touchSwipe(page, slider.track, { x: 1, y: 0 });
  await expect
    .poll(async () => Number(await slider.locator.getAttribute('aria-valuenow')))
    .toBeGreaterThan(80);
});
