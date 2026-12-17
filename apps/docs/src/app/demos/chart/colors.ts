import { Component } from '@angular/core';
import { JigChart } from '@awdlab/jig-chart';

import { months } from './data';

import type { ChartData } from 'chart.js';

@Component({
  imports: [JigChart],
  selector: 'jig-demo-chart-colors',
  template: `<jig-chart label="Signups against target" [data]="data" />`,
  host: { class: 'block w-full' },
})
export class Demo_Chart_Colors {
  /** The first dataset keeps the palette; the second brings its own colour. */
  protected readonly data: ChartData = {
    labels: months,
    datasets: [
      { label: 'Signups', data: [320, 410, 380, 520, 610, 700] },
      {
        type: 'line',
        label: 'Target',
        data: [400, 450, 500, 550, 600, 650],
        borderColor: '#e5484d',
        borderDash: [6, 6],
        pointRadius: 0,
        backgroundColor: 'transparent',
      },
    ],
  };
}
