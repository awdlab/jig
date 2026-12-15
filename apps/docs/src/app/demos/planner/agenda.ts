import { Component } from '@angular/core';
import { JigPlanner, JigPlannerHeader } from '@awdlab/jig-planner';

import { sampleCalendars, sampleItems } from './sample-data';

@Component({
  imports: [JigPlanner, JigPlannerHeader],
  selector: 'jig-demo-planner-agenda',
  template: `
    <jig-planner-header [planner]="planner" [views]="['week', 'agenda']" />
    <jig-planner
      #planner
      class="min-h-0 flex-1"
      view="agenda"
      [agendaDays]="14"
      [items]="items"
      [calendars]="calendars"
    />
  `,
  host: { class: 'flex h-[560px] w-full flex-col gap-2' },
})
export class Demo_Planner_Agenda {
  protected readonly calendars = sampleCalendars;
  protected readonly items = sampleItems();
}
