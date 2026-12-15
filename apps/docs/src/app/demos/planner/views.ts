import { Component, signal } from '@angular/core';
import { JigPlanner, JigPlannerHeader, type PlannerView } from '@awdlab/jig-planner';

import { sampleCalendars, sampleItems } from './sample-data';

@Component({
  imports: [JigPlanner, JigPlannerHeader],
  selector: 'jig-demo-planner-views',
  template: `
    <jig-planner-header [planner]="planner" [views]="['day', 'week', 'month']" />
    <jig-planner
      #planner
      class="min-h-0 flex-1"
      [items]="items"
      [calendars]="calendars"
      [(view)]="view"
      [hiddenDays]="['saturday', 'sunday']"
      dayStart="07:00"
      dayEnd="20:00"
      slotDuration="PT1H"
    />
  `,
  host: { class: 'flex h-[560px] w-full flex-col gap-2' },
})
export class Demo_Planner_Views {
  protected readonly calendars = sampleCalendars;
  protected readonly items = sampleItems();
  protected readonly view = signal<PlannerView>('week');
}
