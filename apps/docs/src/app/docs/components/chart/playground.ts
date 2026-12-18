import { Component, viewChild } from '@angular/core';
import { JigChart } from '@awdlab/jig/chart';

import { revenue } from '../../../demos/chart/data';
import { JigDocsPlayground } from '../../../utils/playground/playground';

@Component({
  selector: 'jig-docs-chart-playground',
  imports: [JigChart, JigDocsPlayground],
  template: `
    <jig-docs-playground [controls]="[{ componentName: 'JigChart', component: component() }]">
      <jig-chart #ref class="w-full" label="Revenue by month" [data]="data" />
    </jig-docs-playground>
  `,
})
export class JigDocsChartPlayground {
  protected readonly component = viewChild.required('ref', { read: JigChart });
  protected readonly data = revenue;
}
