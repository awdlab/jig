import { Component, signal } from '@angular/core';
import { JigPlanner, JigPlannerHeader, type PlannerView } from '@awdlab/jig/planner';

import { sampleCalendars, sampleItems } from './sample-data';

@Component({
  imports: [JigPlanner, JigPlannerHeader],
  selector: 'jig-demo-planner-basic',
  template: `
    <jig-planner-header [planner]="planner" />
    <jig-planner
      #planner
      class="min-h-0 flex-1"
      [items]="items"
      [calendars]="calendars"
      [(view)]="view"
    />
  `,
  host: { class: 'flex h-[640px] w-full flex-col gap-2' },
})
export class Demo_Planner_Basic {
  protected readonly calendars = sampleCalendars;
  protected readonly items = sampleItems();
  protected readonly view = signal<PlannerView>('week');
}
