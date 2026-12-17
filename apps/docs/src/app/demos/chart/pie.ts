import { Component } from '@angular/core';
import { JigChart } from '@awdlab/jig/chart';

import { traffic } from './data';

@Component({
  imports: [JigChart],
  selector: 'jig-demo-chart-pie',
  template: `
    <jig-chart
      class="[--jig-chart-height:16rem]"
      type="doughnut"
      label="Visitors by source"
      [data]="data"
    />
  `,
  host: { class: 'block w-full' },
})
export class Demo_Chart_Pie {
  protected readonly data = traffic;
}
