import test, { expect } from '../helper/test';
import { JigChartHarness } from '@awdlab/jig-playwright';

import { expectNoA11yViolations } from '../helper/axe';
import { expectOutput, loadComponent } from '../helper/load-component';
import { expectScreenshot } from '../helper/screenshot';

const DATA = {
  labels: ['Q1', 'Q2', 'Q3'],
  datasets: [
    { label: 'Revenue', data: [12, 19, 14] },
    { label: 'Costs', data: [8, 11, 9] },
  ],
};

const TEMPLATE = `<jig-chart
  label="Revenue and costs"
  [type]="inputs().type"
  [data]="inputs().data"
  (elementClicked)="output('clicked', $event.label + ':' + $event.value)"
/>`;

test('draws the chart and lists its data in a table', async ({ page }, testInfo) => {
  await loadComponent(
    page,
    { template: TEMPLATE, imports: ['chart'] },
    { inputs: { type: 'bar', data: DATA } }
  );
  const chart = new JigChartHarness(page.locator('jig-chart'));
  await chart.expectDrawn();
  await expect(chart.canvas).toHaveAttribute('aria-label', 'Revenue and costs');
  expect(await chart.tableRows()).toEqual([
    ['Q1', '12', '8'],
    ['Q2', '19', '11'],
    ['Q3', '14', '9'],
  ]);
  await expectScreenshot(page, testInfo, 'bar');
});

test('datasets without colours get the themed palette', async ({ page }) => {
  await loadComponent(
    page,
    { template: TEMPLATE, imports: ['chart'] },
    { inputs: { type: 'bar', data: DATA } }
  );
  const chart = new JigChartHarness(page.locator('jig-chart'));
  await chart.expectDrawn();
  const colors = await chart.locator.evaluate(host => {
    const style = getComputedStyle(host);
    return [1, 2].map(i => style.getPropertyValue(`--jig-chart-series-${i}`).trim());
  });
  expect(colors[0]).toBeTruthy();
  expect(colors[1]).toBeTruthy();
  expect(colors[0]).not.toBe(colors[1]);
});

test('clicking a data point emits elementClicked', async ({ page }) => {
  const handle = await loadComponent(
    page,
    { template: TEMPLATE, imports: ['chart'] },
    { inputs: { type: 'bar', data: DATA } }
  );
  const chart = new JigChartHarness(page.locator('jig-chart'));
  await chart.expectDrawn();
  await chart.clickElement(0, 1);
  await expectOutput(handle, 'clicked', ['Q2:19']);
});

test('is accessible', async ({ page }) => {
  await loadComponent(
    page,
    { template: TEMPLATE, imports: ['chart'] },
    { inputs: { type: 'doughnut', data: DATA } }
  );
  await new JigChartHarness(page.locator('jig-chart')).expectDrawn();
  await expectNoA11yViolations(page);
});

test('options are merged over the themed defaults', async ({ page }) => {
  const legendShown = () =>
    page.locator('jig-chart').evaluate(el => {
      const chart = (window as any).ng.getComponent(el);
      return Object.values(chart)
        .flatMap(value => (value as any)?.legend ?? [])
        .some((legend: any) => legend.options.display);
    });
  await loadComponent(
    page,
    {
      template: `<jig-chart label="Revenue" [data]="inputs().data" [options]="inputs().options" (elementClicked)="output('clicked', true)" />`,
      imports: ['chart'],
    },
    { inputs: { data: DATA, options: { plugins: { legend: { display: false } } } } }
  );
  await new JigChartHarness(page.locator('jig-chart')).expectDrawn();
  expect(await legendShown()).toBe(false);
});
