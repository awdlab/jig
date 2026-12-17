import { Component } from '@angular/core';
import { JigChart } from '@awdlab/jig-chart';

import { revenue, scatter, skills, traffic } from './data';

import type { ChartData, ChartType } from 'chart.js';

type Sample = {
  title: string;
  type: ChartType;
  data: ChartData;
  options?: Record<string, unknown>;
};

const area: ChartData = {
  ...revenue,
  datasets: revenue.datasets.map(dataset => ({ ...dataset, fill: true })),
};

@Component({
  imports: [JigChart],
  selector: 'jig-demo-chart-types',
  template: `
    @for (sample of samples; track sample.title) {
      <figure class="m-0 flex flex-col gap-2">
        <figcaption class="text-sm font-semibold">{{ sample.title }}</figcaption>
        <jig-chart
          class="[--jig-chart-height:14rem]"
          [label]="sample.title"
          [type]="sample.type"
          [data]="sample.data"
          [options]="sample.options ?? {}"
        />
      </figure>
    }
  `,
  host: { class: 'grid w-full gap-6 md:grid-cols-2' },
})
export class Demo_Chart_Types {
  protected readonly samples: Sample[] = [
    { title: 'Bar', type: 'bar', data: revenue },
    {
      title: 'Stacked bar',
      type: 'bar',
      data: revenue,
      options: { scales: { x: { stacked: true }, y: { stacked: true } } },
    },
    { title: 'Line', type: 'line', data: revenue },
    { title: 'Area', type: 'line', data: area },
    { title: 'Doughnut', type: 'doughnut', data: traffic },
    { title: 'Pie', type: 'pie', data: traffic },
    { title: 'Radar', type: 'radar', data: skills },
    { title: 'Polar area', type: 'polarArea', data: traffic },
    { title: 'Scatter', type: 'scatter', data: scatter },
  ];
}
