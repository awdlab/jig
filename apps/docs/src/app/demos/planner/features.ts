import { Component, signal } from '@angular/core';
import {
  JigPlanner,
  JigPlannerHeader,
  applyPlannerEdit,
  providePlanner,
  withReadonlyCalendars,
  withWorkingHours,
} from '@awdlab/jig/planner';

import { sampleCalendars, sampleItems } from './sample-data';

@Component({
  imports: [JigPlanner, JigPlannerHeader],
  selector: 'jig-demo-planner-features',
  providers: [
    providePlanner(
      withWorkingHours({ start: '09:00', end: '17:00', calendarId: 'work' }),
      withWorkingHours({ start: '07:30', end: '12:00', calendarId: 'family' }),
      withReadonlyCalendars(['family'])
    ),
  ],
  template: `
    <jig-planner-header [planner]="planner" [views]="['day', 'week']" />
    <jig-planner
      #planner
      class="min-h-0 flex-1"
      view="day"
      layout="columns"
      [items]="items()"
      [calendars]="calendars"
      (itemMoved)="items.set(apply(items(), $event))"
      (itemResized)="items.set(apply(items(), $event))"
    />
  `,
  host: { class: 'flex h-[560px] w-full flex-col gap-2' },
})
export class Demo_Planner_Features {
  protected readonly calendars = sampleCalendars;
  protected readonly items = signal(sampleItems());
  protected readonly apply = applyPlannerEdit;
}
