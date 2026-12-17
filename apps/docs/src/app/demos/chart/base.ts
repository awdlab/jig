import { Component, signal } from '@angular/core';
import { JigChart } from '@awdlab/jig-chart';
import { JigSelect } from '@awdlab/jig/select';

import { revenue } from './data';

import type { ChartType } from 'chart.js';

@Component({
  imports: [JigChart, JigSelect],
  selector: 'jig-demo-chart-base',
  template: `
    <jig-select class="w-48" label="Chart type" [options]="types" [(value)]="type" />
    <jig-chart label="Revenue by month, in thousands" [type]="type()" [data]="data" />
  `,
  host: { class: 'flex w-full flex-col gap-4' },
})
export class Demo_Chart_Base {
  protected readonly types: { label: string; value: ChartType }[] = [
    { label: 'Bar', value: 'bar' },
    { label: 'Line', value: 'line' },
    { label: 'Radar', value: 'radar' },
  ];
  protected readonly type = signal<ChartType>('bar');
  protected readonly data = revenue;
}
