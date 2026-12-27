import { loadComponent } from '../helper/load-component';
import test, { expect } from '../helper/test';

test('jigAutofocus focuses on render, and again after it was switched off', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `
        <button>Other</button>
        <input aria-label="Name" [jigAutofocus]="inputs().focus" />`,
      imports: ['autofocus'],
    },
    { inputs: { focus: true } }
  );
  const input = page.getByRole('textbox');
  await expect(input).toBeFocused();

  await page.getByRole('button').focus();
  await handle.setInputs({ focus: false });
  await expect(input).not.toBeFocused();
  await handle.setInputs({ focus: true });
  await expect(input).toBeFocused();
});

test('jigDrag emits start, moves and end, and swallows the click of a drag', async ({ page }) => {
  const handle = await loadComponent(page, {
    template: `
      <button
        jigDrag
        style="margin: 40px; width: 100px; height: 40px"
        (dragStarted)="output('log', 'start')"
        (dragged)="output('delta', $event.deltaX)"
        (dragEnded)="output('log', 'end')"
        (click)="output('log', 'click')"
      >Drag</button>`,
    imports: ['drag'],
  });
  const button = page.getByRole('button');
  await button.click();
  expect((await handle.getOutputLog())['log']).toEqual(['end', 'click']);

  const box = (await button.boundingBox())!;
  await page.mouse.move(box.x + 10, box.y + 10);
  await page.mouse.down();
  await page.mouse.move(box.x + 50, box.y + 10, { steps: 4 });
  await page.mouse.up();

  const log = await handle.getOutputLog();
  expect(log['log']).toEqual(['end', 'click', 'start', 'end']);
  expect(log['delta']!.reduce((sum, delta) => sum + delta, 0)).toBe(40);
});

test('jigScrollAmount reports the end of an external container within the threshold', async ({
  page,
}) => {
  const handle = await loadComponent(page, {
    template: `
      <div #container data-testid="container" style="height: 100px; overflow: auto">
        <div
          jigScrollAmount
          [jigScrollAmountContainer]="container"
          [jigScrollAmountEndThreshold]="50"
          (endReached)="output('end', true)"
          style="height: 400px"
        ></div>
      </div>`,
    imports: ['scrollAmount'],
  });
  const scrollTo = (top: number) =>
    page.getByTestId('container').evaluate((el, top) => {
      el.scrollTop = top;
      return new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    }, top);
  const ends = async () => (await handle.getOutputLog())['end']?.length ?? 0;
  const initial = await ends();

  await scrollTo(200);
  expect(await ends()).toBe(initial);
  await scrollTo(260);
  await expect.poll(ends).toBe(initial + 1);
  await scrollTo(300);
  expect(await ends()).toBe(initial + 1);
});

test('jigMovableChangeCursor=false leaves the cursor of the handle alone', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `
        <div jigMovable [jigMovableDragHandle]="grip" [jigMovableChangeCursor]="inputs().cursor">
          <div #grip>Handle</div>
        </div>`,
      imports: ['movable'],
    },
    { inputs: { cursor: true } }
  );
  await expect(page.getByText('Handle')).toHaveCSS('cursor', 'grab');

  await handle.setInputs({ cursor: false });
  await expect(page.getByText('Handle')).toHaveCSS('cursor', 'auto');
});

test('jigResizableSizeLimits clamp a resize', async ({ page }) => {
  await loadComponent(page, {
    template: `
      <div
        jigResizable
        [jigResizableSizeLimits]="{ minWidth: 80, minHeight: '3rem', maxWidth: 240, maxHeight: null }"
        style="width: 160px; height: 100px"
      >Panel</div>`,
    imports: ['resizable'],
  });
  const panel = page.getByText('Panel');
  // Whether a synthetic drag drives the native grip depends on the browser, so the size is set directly.
  const resizeTo = async (width: number) => {
    await panel.hover();
    await page.mouse.down();
    await panel.evaluate((el, width) => (el.style.width = `${width}px`), width);
    await expect(panel).toHaveCSS('min-width', '80px');
    await page.mouse.up();
  };

  await resizeTo(600);
  await expect(panel).toHaveCSS('width', '240px');
  await resizeTo(20);
  await expect(panel).toHaveCSS('width', '80px');
  await expect(panel).toHaveCSS('min-height', '48px');
});
