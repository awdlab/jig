import { JigPopoverHarness } from '@awdlab/jig-playwright';
import test, { expect } from '@playwright/test';
import { loadComponent } from '../helper/load-component';
import { useRtl } from '../helper/direction';
import { expectScreenshot } from '../helper/screenshot';
import { expectNoA11yViolations } from '../helper/axe';

test('base', async ({ page }, testInfo) => {
  const handle = await loadComponent(page, {
    template: `
      <button #anchor (click)="popover.show()">Open</button>
      <jig-popover #popover [anchor]="anchor"> Content </jig-popover>
    `,
    imports: ['popover'],
  });

  const popover = new JigPopoverHarness(page.locator('jig-popover').first());
  await popover.expectRendered();
  await expectScreenshot(page, testInfo, 'closed');

  const button = page.locator('button').first();
  await button.click();
  await popover.expectOpened();
  await expectScreenshot(page, testInfo, 'opened');
});

test('lazy', async ({ page }, testInfo) => {
  const handle = await loadComponent(page, {
    template: `
      <button #anchor (click)="popover.show()">Open</button>
      <jig-popover #popover [anchor]="anchor" [options]="{ cache: true }">
        <ng-template #lazy>
          <dummy>
            Content
          </dummy>
        </ng-template>
      </jig-popover>
    `,
    imports: ['popover', 'dummyComponent'],
  });
  const popover = new JigPopoverHarness(page.locator('jig-popover').first());
  await popover.expectRendered(false);
  await expectScreenshot(page, testInfo, 'closed');

  const button = page.locator('button').first();
  await button.click();
  await popover.expectRendered(true);
  await popover.expectOpened();
  await expectScreenshot(page, testInfo, 'opened');
});

test('stale reference after removal', async ({ page }) => {
  const handle = await loadComponent(page, {
    template: `
      <button #anchor>Open</button>
      @if (inputs().visible) {
        <jig-popover #popover [anchor]="anchor"> Content </jig-popover>
      }
    `,
    imports: ['popover'],
  });
  await handle.setInputs({ visible: true });

  const popover = new JigPopoverHarness(page.locator('jig-popover').first());
  await popover.expectRendered();

  // Keep a reference (as consumers driving show()/hide() imperatively do), then drop the popover.
  await page.evaluate(() => {
    const el = document.querySelector('jig-popover')!;
    (window as any).__popover = (window as any).ng.getComponent(el);
    (window as any).__popover.show();
  });
  await handle.setInputs({ visible: false });
  await expect(page.locator('jig-popover')).toHaveCount(0);

  const error = await page.evaluate(() => {
    try {
      (window as any).__popover.hide();
      (window as any).__popover.show();
      (window as any).__popover.toggle();
      return null;
    } catch (err) {
      return String(err);
    }
  });
  expect(error).toBeNull();
});

test('a popover left visible outside the top layer does not reflow its anchor', async ({
  page,
}) => {
  await loadComponent(page, {
    template: `
      <div>
        <button #anchor (click)="popover.show()">Open</button>
        <jig-popover #popover [anchor]="anchor">
          <div style="width: 200px; height: 300px">Content</div>
        </jig-popover>
      </div>
      <div id="after" style="height: 20px"></div>
    `,
    imports: ['popover'],
  });

  const popover = new JigPopoverHarness(page.locator('jig-popover').first());
  await page.locator('button').first().click();
  await popover.expectOpened();

  const after = page.locator('#after');
  const before = (await after.boundingBox())!.y;

  // Safari drops a closing popover out of the top layer while it is still displayed. Force that
  // state: in flow the 300px content would push everything below it down.
  await page
    .locator('jig-popover > div')
    .first()
    .evaluate((el: HTMLElement) => {
      el.hidePopover();
      el.style.display = 'flex';
    });

  expect((await after.boundingBox())!.y).toBe(before);
});

test('is never painted before it is positioned', async ({ page }) => {
  // Hold the floating-ui module back so the unpositioned window spans several frames.
  // Matched on content, not URL — the dev server names that chunk differently depending
  // on whether its dependency cache is warm.
  let held = false;
  await page.route(/\.js(\?|$)/, async route => {
    const response = await route.fetch();
    if ((await response.text()).includes('computePosition')) {
      held = true;
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    await route.fulfill({ response });
  });

  await loadComponent(page, {
    template: `
      <button #anchor (click)="popover.show()">Open</button>
      <jig-popover #popover [anchor]="anchor"> Content </jig-popover>
    `,
    imports: ['popover'],
  });

  const popover = new JigPopoverHarness(page.locator('jig-popover').first());

  // Record the wrapper's box on every frame it is actually painted.
  await page.evaluate(selector => {
    const frames: string[] = [];
    (window as unknown as { __frames: string[] }).__frames = frames;
    const element = document.querySelector(selector) as HTMLElement;
    const sample = () => {
      if (element.matches(':popover-open') && getComputedStyle(element).visibility !== 'hidden') {
        const box = element.getBoundingClientRect();
        frames.push(
          [box.x, box.y, box.width, box.height].map(value => Math.round(value)).join(',')
        );
      }
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  }, popover.classes.wrapper);

  await page.locator('button').first().click();
  await popover.expectOpened();
  await page.waitForTimeout(300);

  const frames = await page.evaluate(() => (window as unknown as { __frames: string[] }).__frames);
  expect(held).toBe(true);
  expect(frames.length).toBeGreaterThan(0);
  expect([...new Set(frames)]).toEqual([frames[frames.length - 1]]);
});

test('accessibility (axe)', async ({ page }) => {
  await loadComponent(page, {
    template: `
      <button #anchor (click)="popover.show()">Open</button>
      <jig-popover #popover [anchor]="anchor"> Content </jig-popover>
    `,
    imports: ['popover'],
  });

  const popover = new JigPopoverHarness(page.locator('jig-popover').first());

  // Open so the scan covers the opened overlay content.
  await page.locator('button').first().click();
  await popover.expectOpened();

  await expectNoA11yViolations(page);
});

test('rtl', async ({ page }, testInfo) => {
  await useRtl(page);
  await loadComponent(page, {
    template: `
      <button #anchor (click)="popover.show()">Open</button>
      <jig-popover #popover [anchor]="anchor"> Content </jig-popover>
    `,
    imports: ['popover'],
  });
  await page.getByText('Open').click();
  await expect(page.locator('jig-popover')).toBeVisible();
  await expectScreenshot(page, testInfo);
});

const GAP_CASES: {
  name: string;
  button: string;
  width: number;
  placement: string;
  check: (left: number, right: number) => void;
}[] = [
  {
    name: 'keeps a gap when shifted in from the left',
    button: 'left: 0',
    width: 260,
    placement: 'bottom',
    check: left => expect(left).toBeCloseTo(8, 0),
  },
  {
    name: 'keeps a gap when shifted in from the right',
    button: 'right: 0',
    width: 260,
    placement: 'bottom',
    check: (_, right) => expect(right).toBeCloseTo(8, 0),
  },
  {
    name: 'splits the room evenly when both gaps do not fit',
    button: 'left: 0',
    width: 372,
    placement: 'bottom',
    check: (left, right) => {
      expect(left).toBeGreaterThan(0);
      expect(Math.abs(left - right)).toBeLessThanOrEqual(1);
    },
  },
  {
    name: 'stays aligned with an anchor at the edge when it fits',
    button: 'left: 0',
    width: 100,
    placement: 'bottom-start',
    check: left => expect(left).toBe(0),
  },
];

for (const { name, button, width, placement, check } of GAP_CASES) {
  test(`screen edge: ${name}`, async ({ page }) => {
    await page.setViewportSize({ width: 400, height: 400 });
    await loadComponent(page, {
      template: `
        <button #anchor style="position: absolute; top: 0; ${button}" (click)="popover.show()">Open</button>
        <jig-popover #popover [anchor]="anchor" [options]="{ placement: '${placement}' }">
          <div style="width: ${width}px">Content</div>
        </jig-popover>
      `,
      imports: ['popover'],
    });
    await page.locator('button').first().click();
    await new JigPopoverHarness(page.locator('jig-popover').first()).expectOpened();

    const box = (await page.locator('jig-popover > div').first().boundingBox())!;
    check(box.x, 400 - box.x - box.width);
  });
}

test('closeOnFocusLeave closes once the focus moves out, and leaves it there', async ({ page }) => {
  await loadComponent(page, {
    template: `
      <button #anchor (click)="popover.toggle()">Open</button>
      <jig-popover #popover [anchor]="anchor" closeBy="none" closeOnFocusLeave>
        <input #inside aria-label="Inside" (focus)="nested.show()" />
      </jig-popover>
      <jig-popover #nested [anchor]="inside" closeBy="none">
        <input aria-label="Nested" />
      </jig-popover>
      <input aria-label="Next" style="display: block; margin-top: 200px" />
    `,
    imports: ['popover'],
  });
  const popover = new JigPopoverHarness(page.locator('jig-popover').first());
  const inside = page.getByLabel('Inside');

  await page.getByRole('button', { name: 'Open' }).focus();
  await page.keyboard.press('Enter');
  await popover.expectOpened();

  for (const target of [
    inside,
    page.getByLabel('Nested'),
    page.getByRole('button', { name: 'Open' }),
    inside,
  ]) {
    await expect(target).toBeVisible();
    await target.focus();
    await expect(target).toBeFocused();
    await popover.expectOpened();
  }

  // What the browser does when the window loses the focus: no element gets it.
  await inside.blur();
  await popover.expectOpened();

  await page.getByLabel('Next').focus();
  await expect(inside).toBeHidden();
  await expect(page.getByLabel('Next')).toBeFocused();
});

test('without closeOnFocusLeave the popover stays open when the focus leaves', async ({ page }) => {
  await loadComponent(page, {
    template: `
      <button #anchor (click)="popover.toggle()">Open</button>
      <jig-popover #popover [anchor]="anchor"><input aria-label="Inside" /></jig-popover>
      <input aria-label="Next" style="display: block; margin-top: 200px" />
    `,
    imports: ['popover'],
  });
  const popover = new JigPopoverHarness(page.locator('jig-popover').first());
  await page.getByRole('button', { name: 'Open' }).click();
  await popover.expectOpened();
  await expect(page.getByLabel('Inside')).toBeVisible();
  await page.getByLabel('Inside').focus();
  await page.getByLabel('Next').focus();
  await expect(page.getByLabel('Next')).toBeFocused();
  await popover.expectOpened();
});

test('returns the focus when it is destroyed while open', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `
        <button #anchor>Open</button>
        @if (inputs().visible) {
          <jig-popover #popover [anchor]="anchor" [open]="inputs().open">
            <input aria-label="Inside" />
          </jig-popover>
        }
      `,
      imports: ['popover'],
    },
    { inputs: { visible: true, open: false } }
  );
  const opener = page.getByRole('button', { name: 'Open' });
  await opener.focus();
  await handle.setInputs({ visible: true, open: true });
  await expect(page.getByLabel('Inside')).toBeVisible();
  await page.getByLabel('Inside').focus();
  await expect(page.getByLabel('Inside')).toBeFocused();
  await handle.setInputs({ visible: false, open: true });
  await expect(page.locator('jig-popover')).toHaveCount(0);
  await expect(opener).toBeFocused();
});
