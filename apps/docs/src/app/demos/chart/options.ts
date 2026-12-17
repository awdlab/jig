import { Component } from '@angular/core';
import { JigChart } from '@awdlab/jig-chart';

import { months } from './data';

import type { ChartData } from 'chart.js';

@Component({
  imports: [JigChart],
  selector: 'jig-demo-chart-options',
  template: ` <jig-chart label="Orders and conversion rate" [data]="data" [options]="options" /> `,
  host: { class: 'block w-full' },
})
export class Demo_Chart_Options {
  protected readonly data: ChartData = {
    labels: months,
    datasets: [
      { label: 'Orders', data: [120, 150, 110, 170, 190, 210], yAxisID: 'y' },
      {
        type: 'line',
        label: 'Conversion (%)',
        data: [2.1, 2.4, 2.0, 2.8, 3.1, 3.4],
        yAxisID: 'rate',
        tension: 0.3,
      },
    ],
  };

  /** Chart.js options are merged over the themed defaults; colours stay themed. */
  protected readonly options = {
    plugins: { legend: { position: 'bottom' } },
    scales: {
      y: { beginAtZero: true, title: { display: true, text: 'Orders' } },
      rate: { position: 'right', grid: { drawOnChartArea: false } },
    },
  };
}
