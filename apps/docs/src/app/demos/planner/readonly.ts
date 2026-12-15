import { Component } from '@angular/core';
import { JigPlanner } from '@awdlab/jig-planner';

import { sampleCalendars, sampleItems } from './sample-data';

@Component({
  imports: [JigPlanner],
  selector: 'jig-demo-planner-readonly',
  template: `
    <jig-planner
      class="h-full"
      view="week"
      readonly
      [drillDown]="false"
      [nowIndicator]="false"
      [items]="items"
      [calendars]="calendars"
    />
  `,
  host: { class: 'block h-[480px] w-full' },
})
export class Demo_Planner_Readonly {
  protected readonly calendars = sampleCalendars;
  protected readonly items = sampleItems();
}
