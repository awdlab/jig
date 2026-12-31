import test, { expect, type CDPSession, type Page } from '../helper/test';
import { JigSwipeViewHarness } from '@awdlab/jig-playwright';

import { expectNoA11yViolations } from '../helper/axe';
import { useRtl } from '../helper/direction';
import { loadComponent } from '../helper/load-component';
import { expectScreenshot } from '../helper/screenshot';

const WIDTH = 600;

/** Loads a 600 px wide view whose pages hold a button; `attrs` are extra bindings of the view. */
async function load(
  page: Page,
  attrs = '',
  {
    content = '<h3>Page {{ index }}</h3><button>Open {{ index }}</button>',
    style = 'height: 200px',
    search = '',
  } = {}
) {
  const handle = await loadComponent(
    page,
    {
      template: `
        <button id="next" (click)="view.step(1)">Next</button>
        <button id="previous" (click)="view.step(-1)">Previous</button>
        <jig-swipe-view #view style="width: ${WIDTH}px; ${style}" ${attrs}
          [index]="inputs().index ?? 0" (indexChange)="output('index', $event)">
          <ng-template #content let-index let-state="state">${content}</ng-template>
        </jig-swipe-view>`,
      imports: ['swipeView'],
    },
    { inputs: {} },
    { search }
  );
  const view = new JigSwipeViewHarness(page.locator('jig-swipe-view'));
  const start = await view.shownPage.boundingBox();
  return {
    handle,
    view,
    next: page.locator('#next'),
    previous: page.locator('#previous'),
    changes: async () => (await handle.getOutputLog())['index'] ?? [],
    left: async () => ((await view.shownPage.boundingBox())?.x ?? 0) - (start?.x ?? 0),
  };
}

/** Makes glides last long enough to look at them. */
const slowDown = (page: Page) =>
  page.addStyleTag({ content: 'jig-swipe-view { --jig-swipe-view-duration: 2s; }' });

test('shows one page', async ({ page }, testInfo) => {
  const { view } = await load(page, '', {
    content: '<div style="height: 200px; background: #ccd">Page {{ index }}</div>',
  });
  await expect(view.pages).toHaveCount(3);
  await expectScreenshot(view.locator, testInfo);
});

test('has no violations', async ({ page }) => {
  const { view } = await load(page);
  await expect(view.pages).toHaveCount(3);
  await expectNoA11yViolations(page, { include: 'jig-swipe-view' });
});

test.describe('paging', () => {
  test('the next page follows the finger and shows once released', async ({ page }) => {
    const { view, changes, left } = await load(page);
    await expect(view.pages).toHaveCount(3);
    await view.expectStates('standby', 'active', 'standby');
    await view.swipe(-250, { release: false });
    await view.expectMoving();
    await view.expectStates('standby', 'active', 'visible');
    expect(await left()).toBeCloseTo(-250, 0);
    await expect(view.pages.nth(2)).toHaveAttribute('inert', '');
    expect(await changes()).toEqual([]);

    await view.touch('pointerup', { x: 50, y: 100 });
    await view.expectMoving(false);
    await expect(view.shownPage).toContainText('Page 1');
    expect(await changes()).toEqual([1]);
    expect(await left()).toBeCloseTo(0, 0);
    await view.expectStates('standby', 'active', 'standby');
  });

  test('a short slow swipe springs back', async ({ page }) => {
    const { view, changes, left } = await load(page);
    await view.swipe(-150, { hold: 200 });
    await view.expectMoving(false);
    expect(await left()).toBeCloseTo(0, 0);
    expect(await changes()).toEqual([]);
  });

  test('the old page stays active until the new one is at rest', async ({ page }) => {
    const { view, next } = await load(page, '', { search: '?animations' });
    await expect(view.pages).toHaveCount(3);
    await view.holdGlide(0.3, () => next.click());
    await expect(view.shownPage).toContainText('Page 1');
    await view.expectStates('standby', 'active', 'visible', 'standby');
    await page.evaluate(() => document.getAnimations().forEach(animation => animation.finish()));
    await view.expectMoving(false);
    await view.expectStates('standby', 'active', 'standby');
  });

  test('quick swipes and steps in a row all count', async ({ page }) => {
    const { view, next, changes, left } = await load(page, '', { search: '?animations' });
    await slowDown(page);
    await next.click();
    await view.swipe(-200);
    await view.swipe(-200);
    await next.click();
    await expect(view.shownPage).toContainText('Page 4');
    await view.expectMoving(false);
    expect(await left()).toBeCloseTo(0, 0);
    expect(await changes()).toEqual([1, 2, 3, 4]);
    await expect(view.pages).toHaveCount(3);
  });

  test('a swipe that lands before the step before it is drawn counts', async ({ page }) => {
    const { view, next, changes, left } = await load(page, '', { search: '?animations' });
    await expect(view.pages).toHaveCount(3);
    await next.evaluate((button: HTMLElement) => {
      button.click();
      document.querySelector('jig-swipe-view button')!.dispatchEvent(
        new PointerEvent('pointerdown', {
          pointerId: 1,
          pointerType: 'touch',
          isPrimary: true,
          clientX: 300,
          clientY: 100,
          bubbles: true,
        })
      );
    });
    await expect(view.shownPage).toContainText('Page 1');
    await view.touch('pointermove', { x: 200, y: 100 });
    await view.touch('pointermove', { x: -700, y: 100 });
    await view.touch('pointerup', { x: -700, y: 100 });
    await expect(view.shownPage).toContainText('Page 2');
    await view.expectMoving(false);
    expect(await left()).toBeCloseTo(0, 0);
    expect(await changes()).toEqual([1, 2]);
  });

  test('writing index jumps and stops a glide', async ({ page }) => {
    const { view, handle, next, left } = await load(page, '', { search: '?animations' });
    await view.holdGlide(0.3, () => next.click());
    await handle.setInputs({ index: 7 });
    await expect(view.shownPage).toContainText('Page 7');
    await view.expectMoving(false);
    expect(await left()).toBeCloseTo(0, 0);
    await view.expectStates('standby', 'active', 'standby');
  });

  test('is mirrored in right-to-left layouts', async ({ page }) => {
    await useRtl(page);
    const { view, changes, left } = await load(page);
    await view.swipe(250);
    await view.expectMoving(false);
    expect(await changes()).toEqual([1]);
    expect(await left()).toBeCloseTo(0, 0);
  });

  test('nothing glides under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const { view, next } = await load(page, '', { search: '?animations' });
    await page.addStyleTag({ content: 'jig-swipe-view { --jig-swipe-view-duration: 60s; }' });
    await next.click();
    await view.expectMoving(false);
    await expect(view.shownPage).toContainText('Page 1');
  });
});

test.describe('limits', () => {
  test('the page resists and springs back at the end', async ({ page }) => {
    const { view, next, previous, changes, left } = await load(page, '[min]="0" [max]="1"');
    await expect(view.pages).toHaveCount(2);
    await previous.click();
    await view.swipe(250, { release: false });
    expect(await left()).toBeCloseTo(75, 0);
    await view.touch('pointerup', { x: 550, y: 100 });
    await view.expectMoving(false);
    expect(await changes()).toEqual([]);
    await next.click();
    await next.click();
    await view.expectMoving(false);
    expect(await changes()).toEqual([1]);
  });

  test('loop goes on with the first page after the last', async ({ page }) => {
    const { view, handle, next, previous, changes, left } = await load(
      page,
      '[min]="0" [max]="11" loop'
    );
    await handle.setInputs({ index: 11 });
    await expect(view.pages).toHaveText([/Page 10/, /Page 11/, /Page 0/]);
    await view.swipe(-250);
    await view.expectMoving(false);
    await expect(view.shownPage).toContainText('Page 0');
    expect(await left()).toBeCloseTo(0, 0);
    await next.click();
    await previous.click();
    await previous.click();
    await expect(view.shownPage).toContainText('Page 11');
    expect(await changes()).toEqual([0, 1, 0, 11]);
  });

  test('two looping pages are each other’s neighbour on both sides', async ({ page }) => {
    const { view, next, changes } = await load(page, '[min]="1" [max]="2" [loop]="true"');
    // 0 is out of range and wraps to the last page.
    await expect(view.pages).toHaveText([/Page 1/, /Page 2/, /Page 1/]);
    await next.click();
    await next.click();
    expect(await changes()).toEqual([1, 2]);
  });

  test('loop without both limits has no effect', async ({ page }) => {
    const { view } = await load(page, '[min]="0" loop');
    await expect(view.pages).toHaveCount(2);
  });
});

test.describe('blocking', () => {
  test('disabled ignores touches but not steps', async ({ page }) => {
    const { view, next, changes } = await load(page, 'disabled');
    await view.swipe(-250);
    await view.expectMoving(false);
    expect(await changes()).toEqual([]);
    await next.click();
    expect(await changes()).toEqual([1]);
  });

  test('disabling drops a touch that is not a swipe yet', async ({ page }) => {
    const { view, handle, changes } = await load(page, '[disabled]="!!inputs().disabled"');
    await view.touch('pointerdown', { x: 400, y: 100 });
    await handle.setInputs({ disabled: true });
    await expect(view.locator).toHaveAttribute('data-disabled', '');
    await view.touch('pointermove', { x: 100, y: 100 });
    await view.expectMoving(false);
    await view.touch('pointerup', { x: 100, y: 100 });
    expect(await changes()).toEqual([]);
  });

  test('a vertical touch and a second finger are no swipe', async ({ page }) => {
    const { view, changes } = await load(page);
    await view.touch('pointerdown', { x: 400, y: 80 });
    await view.touch('pointermove', { x: 390, y: 120 });
    await view.touch('pointermove', { x: 50, y: 120 });
    await view.expectMoving(false);
    await view.touch('pointerup', { x: 50, y: 120 });
    await view.swipe(-250, { release: false });
    await view.touch('pointerdown', { x: 200, y: 150 }, 2);
    await view.touch('pointerup', { x: 100, y: 100 });
    await view.expectMoving(false);
    expect(await changes()).toEqual([]);
  });

  test('content keeps a touch by stopping its pointerdown', async ({ page }) => {
    const { view, changes } = await load(page, '', {
      content:
        '<div style="height: 200px" (pointerdown)="$event.stopPropagation()">Page {{ index }}</div>',
    });
    await view.swipe(-250);
    await view.expectMoving(false);
    expect(await changes()).toEqual([]);
  });
});

for (const rtl of [false, true]) {
  test(`content scrolls sideways before it pages${rtl ? ' in RTL' : ''}`, async ({ page }) => {
    if (rtl) await useRtl(page);
    const { view, changes } = await load(page, '', {
      content:
        '<div class="wide" style="height: 200px; overflow-x: auto"><p style="width: 900px">Page {{ index }}</p></div>',
    });
    const forward = rtl ? 250 : -250;
    await view.swipe(forward);
    await view.expectMoving(false);
    expect(await changes()).toEqual([]);
    await view.shownPage
      .locator('.wide')
      .evaluate((el, end) => (el.scrollLeft = end), rtl ? -900 : 900);
    await view.swipe(-forward);
    await view.expectMoving(false);
    expect(await changes()).toEqual([]);
    await view.swipe(forward);
    await expect(view.shownPage).toContainText('Page 1');
    expect(await changes()).toEqual([1]);
  });
}

test.describe('focus', () => {
  test('moves to the new page when it was in the old one', async ({ page }) => {
    const { view } = await load(page);
    await view.shownPage.getByRole('button').focus();
    await view.swipe(-250);
    await view.expectMoving(false);
    await expect(view.shownPage).toContainText('Page 1');
    await expect(view.shownPage).toBeFocused();
  });

  test('stays on a button outside', async ({ page }) => {
    const { view, next } = await load(page);
    await next.focus();
    await page.keyboard.press('Enter');
    await expect(view.shownPage).toContainText('Page 1');
    await expect(next).toBeFocused();
  });
});

test('height follows the shown page', async ({ page }) => {
  const { view, next } = await load(page, '', {
    style: '',
    content: '<div [style.height.px]="100 + index * 50">Page {{ index }}</div>',
  });
  const height = async () => (await view.locator.boundingBox())?.height;
  await expect(view.pages).toHaveCount(3);
  expect(await height()).toBe(100);
  await next.click();
  await expect(view.shownPage).toContainText('Page 1');
  await view.expectMoving(false);
  expect(await height()).toBe(150);
});

test.describe('with real touches', () => {
  test.use({ hasTouch: true });

  /** Sends a touch from (400, 120) through points relative to it. */
  async function drag(cdp: CDPSession, points: [number, number][]) {
    const at = ([x, y]: [number, number]) => [{ x: 400 + x, y: 120 + y }];
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at([0, 0]) });
    for (const point of points) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(point) });
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }

  test('a swipe in an arc pages, up and down scrolls', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'only Chromium can send real touches');
    const { view, changes } = await load(page);
    await page.addStyleTag({ content: 'body { height: 3000px !important; }' });
    const cdp = await page.context().newCDPSession(page);
    const scrollY = () => page.evaluate(() => window.scrollY);
    await drag(cdp, [
      [-5, -9],
      [-9, -18],
      [-16, -24],
      [-33, -28],
      [-150, -30],
      [-300, -30],
    ]);
    await expect(view.shownPage).toContainText('Page 1');
    await view.expectMoving(false);
    expect(await scrollY()).toBe(0);
    await drag(cdp, [
      [-2, -20],
      [-4, -50],
      [-6, -80],
      [-8, -110],
    ]);
    await expect.poll(scrollY).toBeGreaterThan(30);
    expect(await changes()).toEqual([1]);
  });
});
