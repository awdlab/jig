import { Component, signal } from '@angular/core';
import { JigChart, type ChartElementEvent } from '@awdlab/jig/chart';

import { traffic } from './data';

@Component({
  imports: [JigChart],
  selector: 'jig-demo-chart-events',
  template: `
    <jig-chart
      class="[--jig-chart-height:14rem]"
      label="Visitors by source"
      [data]="data"
      (elementClicked)="clicked.set($event)"
    />
    <p class="mt-2 text-sm">
      {{ clicked() ? clicked()!.label + ': ' + clicked()!.value : 'Click a bar.' }}
    </p>
  `,
  host: { class: 'block w-full' },
})
export class Demo_Chart_Events {
  protected readonly data = traffic;
  protected readonly clicked = signal<ChartElementEvent | null>(null);
}
