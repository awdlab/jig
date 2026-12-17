import { expect, type Locator } from '@playwright/test';
import { JigHarness } from '../harness.js';

/** Drives a `jig-chart`: its canvas, its screen reader table and clicks on data points. */
export class JigChartHarness extends JigHarness {
  public readonly canvas: Locator;
  /** The visually hidden data table. */
  public readonly table: Locator;

  constructor(locator: Locator) {
    super(locator);
    this.canvas = locator.locator('canvas');
    this.table = locator.locator('table');
  }

  /** Waits until Chart.js has drawn into the canvas. */
  public async expectDrawn() {
    await expect
      .poll(() =>
        this.canvas.evaluate(canvas => {
          const { width, height } = canvas as HTMLCanvasElement;
          const data = (canvas as HTMLCanvasElement)
            .getContext('2d')
            ?.getImageData(0, 0, width, height).data;
          return !!data && data.some(value => value !== 0);
        })
      )
      .toBe(true);
  }

  /** The table's body rows, as the text of their cells. */
  public async tableRows(): Promise<string[][]> {
    return this.table
      .locator('tbody tr')
      .evaluateAll(rows =>
        rows.map(row => [...row.querySelectorAll('th, td')].map(cell => cell.textContent.trim()))
      );
  }

  /** Clicks the centre of a data point, found through the Chart.js instance. */
  public async clickElement(datasetIndex: number, index: number) {
    const box = await this.canvas.boundingBox();
    const point = await this.locator.evaluate(
      (host, [dataset, i]) => {
        const chart = (
          window as unknown as {
            ng: { getComponent(el: Element): { instance(): any } };
          }
        ).ng
          .getComponent(host)
          .instance();
        return chart.getDatasetMeta(dataset).data[i].getCenterPoint() as { x: number; y: number };
      },
      [datasetIndex, index] as const
    );
    if (!box) throw new Error('The chart has no canvas');
    await this.page.mouse.click(box.x + point.x, box.y + point.y);
  }
}
