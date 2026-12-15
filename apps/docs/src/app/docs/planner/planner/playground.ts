import { Component, viewChild } from '@angular/core';
import { JigPlanner } from '@awdlab/jig-planner';

import { JigDocsPlayground } from '../../../utils/playground/playground';
import { sampleCalendars, sampleItems } from '../../../demos/planner/sample-data';

@Component({
  selector: 'jig-docs-planner-playground',
  imports: [JigPlanner, JigDocsPlayground],
  template: `
    <jig-docs-playground [controls]="[{ componentName: 'JigPlanner', component: component() }]">
      <div class="h-[560px] w-full">
        <jig-planner #ref class="h-full" [items]="items" [calendars]="calendars" />
      </div>
    </jig-docs-playground>
  `,
})
export class JigDocsPlannerPlayground {
  protected readonly component = viewChild.required('ref', { read: JigPlanner });
  protected readonly calendars = sampleCalendars;
  protected readonly items = sampleItems();
}
