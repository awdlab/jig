import { Component, signal } from '@angular/core';
import {
  JigPlanner,
  JigPlannerHeader,
  type PlannerEvent,
  type PlannerSwipe,
} from '@awdlab/jig/planner';
import { JigSelectButton } from '@awdlab/jig/select-button';

import { sampleCalendars } from './sample-data';

@Component({
  imports: [JigPlanner, JigPlannerHeader, JigSelectButton],
  selector: 'jig-demo-planner-swipe',
  template: `
    <jig-select-button
      class="self-start"
      label="Swipe"
      [options]="modes"
      [value]="swipe()"
      (valueChange)="swipe.set($event ?? 'full')"
    />
    <jig-planner-header [planner]="planner" [views]="['month']" />
    <jig-planner
      #planner
      class="min-h-0 flex-1"
      view="month"
      [swipe]="swipe()"
      [items]="items"
      [calendars]="calendars"
    />
  `,
  host: { class: 'flex h-[640px] w-full flex-col gap-2' },
})
export class Demo_Planner_Swipe {
  protected readonly calendars = sampleCalendars;
  protected readonly items = busyMonths();
  protected readonly modes: { label: string; value: PlannerSwipe }[] = [
    { label: 'Full', value: 'full' },
    { label: 'Grid', value: 'grid' },
  ];
  protected readonly swipe = signal<PlannerSwipe>('full');
}

/** Three events a day for a year around today, so every month has something to show. */
function busyMonths(): PlannerEvent[] {
  const timeZone = Temporal.Now.timeZoneId();
  const today = Temporal.Now.plainDateISO(timeZone);
  const titles = ['Standup', 'Lunch', 'Gym', 'Review', 'Errands', 'Call'];
  return Array.from({ length: 365 * 3 }, (_, i) => {
    const date = today.add({ days: Math.floor(i / 3) - 182 });
    const start = date.toZonedDateTime({ timeZone, plainTime: { hour: 9 + (i % 3) * 3 } });
    return {
      id: String(i),
      type: 'event',
      calendarId: sampleCalendars[i % 3]?.id ?? 'work',
      title: titles[(i * 7) % titles.length] ?? '',
      start,
      end: start.add({ hours: 1 }),
    };
  });
}
