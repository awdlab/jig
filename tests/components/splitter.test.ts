import test, { expect } from '../helper/test';
import { JigSplitterHarness } from '@awdlab/jig-playwright';
import { expectOutput, loadComponent } from '../helper/load-component';
import type { TemplateType } from '../../apps/test-wrapper/src/app/window.js';
import { useRtl } from '../helper/direction';
import { expectNoA11yViolations } from '../helper/axe';
import { expectScreenshot } from '../helper/screenshot';

/**
 * The `thin` and `invisible` kinds must expand the divider visually on hover
 * WITHOUT shifting surrounding content: the divider grid track stays fixed
 * (1px for thin, 0px for invisible) while an out-of-flow ::after bar grows.
 */

test('thin kind expands on hover without shifting content', async ({ page }) => {
  await loadComponent(page, {
    template: `
      <jig-splitter
        class="page-center"
        [layout]="'horizontal'"
        [kind]="'thin'"
        style="width: 400px; height: 120px;"
      >
        <jig-splitter-panel [size]="'1fr'">Panel 1</jig-splitter-panel>
        <jig-splitter-panel [size]="'1fr'">Panel 2</jig-splitter-panel>
      </jig-splitter>
    `,
    imports: ['splitter', 'splitterPanel'],
  });

  const handle = page.locator('[role="separator"]');
  await expect(handle).toBeVisible();

  const dividerWidth = () => handle.evaluate(el => (el.parentElement as HTMLElement).offsetWidth);
  const barWidth = () => handle.evaluate(el => parseFloat(getComputedStyle(el, '::after').width));

  // Resting state: 1px track, 1px visible line.
  expect(await dividerWidth()).toBe(1);
  const restBar = await barWidth();

  const panel2 = page.locator('jig-splitter-panel').nth(1);
  const before = await panel2.boundingBox();

  await handle.hover();
  await page.waitForTimeout(250); // let the expand transition finish

  // The bar expanded, but the track and the adjacent panel did not move.
  expect(await barWidth()).toBeGreaterThan(restBar);
  expect(await dividerWidth()).toBe(1);
  const after = await panel2.boundingBox();
  expect(after!.x).toBeCloseTo(before!.x, 0);
});

test('invisible kind has a 0px track and expands on hover', async ({ page }) => {
  await loadComponent(page, {
    template: `
      <jig-splitter
        class="page-center"
        [layout]="'horizontal'"
        [kind]="'invisible'"
        style="width: 400px; height: 120px;"
      >
        <jig-splitter-panel [size]="'1fr'">Panel 1</jig-splitter-panel>
        <jig-splitter-panel [size]="'1fr'">Panel 2</jig-splitter-panel>
      </jig-splitter>
    `,
    imports: ['splitter', 'splitterPanel'],
  });

  const handle = page.locator('[role="separator"]');
  await expect(handle).toBeVisible();

  const dividerWidth = () => handle.evaluate(el => (el.parentElement as HTMLElement).offsetWidth);
  const barWidth = () => handle.evaluate(el => parseFloat(getComputedStyle(el, '::after').width));

  // Resting state: no track, no visible line.
  expect(await dividerWidth()).toBe(0);
  expect(await barWidth()).toBe(0);

  await handle.hover();
  await page.waitForTimeout(250);

  // Expands on hover, still no track (0px).
  expect(await barWidth()).toBeGreaterThan(0);
  expect(await dividerWidth()).toBe(0);
});

test('accessibility (axe)', async ({ page }) => {
  await loadComponent(page, {
    template: `
      <jig-splitter
        class="page-center"
        [layout]="'horizontal'"
        style="width: 400px; height: 120px;"
      >
        <jig-splitter-panel [size]="'1fr'">Panel 1</jig-splitter-panel>
        <jig-splitter-panel [size]="'1fr'">Panel 2</jig-splitter-panel>
      </jig-splitter>
    `,
    imports: ['splitter', 'splitterPanel'],
  });

  await expect(page.locator('[role="separator"]')).toBeVisible();

  await expectNoA11yViolations(page);
});

test('visual', async ({ page }, testInfo) => {
  await loadComponent(
    page,
    {
      template: `
      <jig-splitter
        class="page-center"
        [layout]="'horizontal'"
        [kind]="inputs().kind"
        style="width: 400px; height: 120px;"
      >
        <jig-splitter-panel [size]="'1fr'">Panel 1</jig-splitter-panel>
        <jig-splitter-panel [size]="'1fr'">Panel 2</jig-splitter-panel>
      </jig-splitter>
    `,
      imports: ['splitter', 'splitterPanel'],
    },
    { inputs: { kind: 'default' } }
  );

  await expect(page.locator('[role="separator"]')).toBeVisible();
  await expectScreenshot(page, testInfo, 'horizontal');
});

test('rtl', async ({ page }, testInfo) => {
  await useRtl(page);
  await loadComponent(page, {
    template: `
      <jig-splitter
        class="page-center"
        [layout]="'horizontal'"
        [kind]="'thin'"
        style="width: 400px; height: 120px;"
      >
        <jig-splitter-panel [size]="'1fr'">Panel 1</jig-splitter-panel>
        <jig-splitter-panel [size]="'1fr'">Panel 2</jig-splitter-panel>
      </jig-splitter>
    `,
    imports: ['splitter', 'splitterPanel'],
  });
  await expectScreenshot(page, testInfo);
});

const DRAG_TEMPLATE = `
  <jig-splitter class="page-center" [layout]="'horizontal'" style="width: 400px; height: 120px;">
    <jig-splitter-panel [size]="'1fr'">Panel 1</jig-splitter-panel>
    <jig-splitter-panel [size]="'1fr'">Panel 2</jig-splitter-panel>
  </jig-splitter>
`;

function splitter(page: import('@playwright/test').Page) {
  return new JigSplitterHarness(page.locator('jig-splitter'));
}

/** Drags the divider by `dx` screen pixels. */
async function dragDividerBy(page: import('@playwright/test').Page, dx: number) {
  await splitter(page).dragDivider(0, dx);
}

const firstPanelWidth = async (page: import('@playwright/test').Page) => {
  const box = await page.locator('jig-splitter-panel').first().boundingBox();
  return box!.width;
};

test('dragging the divider toward the inline-end grows the first panel', async ({ page }) => {
  await loadComponent(page, { template: DRAG_TEMPLATE, imports: ['splitter', 'splitterPanel'] });
  const before = await firstPanelWidth(page);

  // LTR: the inline-end is to the right.
  await dragDividerBy(page, 60);
  expect(await firstPanelWidth(page)).toBeGreaterThan(before + 40);
});

test('rtl pointer: dragging the divider toward the inline-end grows the first panel', async ({
  page,
}) => {
  await useRtl(page);
  await loadComponent(page, { template: DRAG_TEMPLATE, imports: ['splitter', 'splitterPanel'] });
  const before = await firstPanelWidth(page);

  // RTL mirrors the panel order, so the inline-end is now to the LEFT. Dragging
  // right (as LTR would) must shrink the first panel instead.
  await dragDividerBy(page, -60);
  expect(await firstPanelWidth(page)).toBeGreaterThan(before + 40);

  const grown = await firstPanelWidth(page);
  await dragDividerBy(page, 60);
  expect(await firstPanelWidth(page)).toBeLessThan(grown - 40);
});

test('ariaLabelledBy names a panel', async ({ page }) => {
  await loadComponent(page, {
    template: `
      <jig-splitter layout="horizontal" style="width: 400px; height: 120px">
        <jig-splitter-panel size="1fr" ariaLabelledBy="files"><h2 id="files">Files</h2></jig-splitter-panel>
        <jig-splitter-panel size="1fr">Panel 2</jig-splitter-panel>
      </jig-splitter>`,
    imports: ['splitter', 'splitterPanel'],
  });
  const splitter = new JigSplitterHarness(page.locator('jig-splitter'));
  await expect(splitter.panels.first()).toHaveAccessibleName('Files');
});

test('storage saves the panel sizes and emits stateSaving and stateLoading', async ({ page }) => {
  const template: TemplateType = {
    template: `
      <jig-splitter
        layout="horizontal"
        style="width: 400px; height: 120px"
        [storage]="{ key: 'splitter-e2e' }"
        (stateSaving)="output('saving', true)"
        (stateLoading)="output('loading', true)"
      >
        <jig-splitter-panel name="files" size="1fr">Files</jig-splitter-panel>
        <jig-splitter-panel name="editor" size="1fr">Editor</jig-splitter-panel>
      </jig-splitter>`,
    imports: ['splitter', 'splitterPanel'],
  };
  const first = await loadComponent(page, template);
  const splitter = new JigSplitterHarness(page.locator('jig-splitter'));
  await splitter.dragDivider(0, 80);
  await expect.poll(async () => (await first.getOutputLog())['saving']?.length ?? 0).not.toBe(0);
  const width = (await splitter.panels.first().boundingBox())!.width;

  const second = await loadComponent(page, template);
  await expectOutput(second, 'loading', [true]);
  await splitter.expectPanelSize(0, width);
});

for (const resizeMode of ['adjacent', 'proportional'] as const) {
  test(`resizeMode ${resizeMode} and lockSizes decide which panels change`, async ({ page }) => {
    await loadComponent(page, {
      template: `
        <jig-splitter layout="horizontal" style="width: 660px; height: 120px" resizeMode="${resizeMode}" lockSizes>
          <jig-splitter-panel size="1fr" ariaLabel="One" />
          <jig-splitter-panel size="1fr" ariaLabel="Two" />
          <jig-splitter-panel size="1fr" ariaLabel="Three" />
        </jig-splitter>`,
      imports: ['splitter', 'splitterPanel'],
    });
    const splitter = new JigSplitterHarness(page.locator('jig-splitter'));
    await expect(splitter.panels.first()).toHaveAccessibleName('One');
    const width = async (index: number) => (await splitter.panels.nth(index).boundingBox())!.width;
    const last = await width(2);

    await splitter.dragDivider(0, 60);
    if (resizeMode === 'adjacent') await splitter.expectPanelSize(2, last);
    else expect(await width(2)).toBeLessThan(last - 10);

    const first = await width(0);
    await splitter.locator.evaluate(el => (el.style.width = '900px'));
    await splitter.expectPanelSize(0, first);
  });
}
