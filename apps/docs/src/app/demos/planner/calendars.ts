import { Component, signal } from '@angular/core';
import { JigCheckbox } from '@awdlab/jig/checkbox';
import { JigFor } from '@awdlab/jig/directives';
import { JigPlanner, JigPlannerHeader, type PlannerLayout } from '@awdlab/jig-planner';
import { JigSelectButton } from '@awdlab/jig/select-button';

import { sampleCalendars, sampleItems } from './sample-data';

@Component({
  imports: [JigPlanner, JigPlannerHeader, JigCheckbox, JigFor, JigSelectButton],
  selector: 'jig-demo-planner-calendars',
  template: `
    <div class="flex flex-wrap items-center gap-4">
      @for (calendar of calendars(); track calendar.id) {
        <div class="flex items-center gap-2">
          <jig-checkbox
            #box
            [value]="calendar.visible !== false"
            (valueChange)="toggle(calendar.id, !!$event)"
          />
          <label [jigFor]="box">{{ calendar.name }}</label>
        </div>
      }
      <jig-select-button class="ms-auto" [options]="layouts" [(value)]="layout" />
    </div>
    <jig-planner-header [planner]="planner" [views]="['day', 'week']" />
    <jig-planner
      #planner
      class="min-h-0 flex-1"
      view="day"
      [items]="items"
      [calendars]="calendars()"
      [layout]="layout()"
    />
  `,
  host: { class: 'flex h-[640px] w-full flex-col gap-2' },
})
export class Demo_Planner_Calendars {
  protected readonly items = sampleItems();
  protected readonly calendars = signal(sampleCalendars);
  protected readonly layout = signal<PlannerLayout>('columns');
  protected readonly layouts = [
    { label: 'Columns', value: 'columns' },
    { label: 'Stacked', value: 'stacked' },
  ];

  protected toggle(id: string, visible: boolean): void {
    this.calendars.update(calendars => calendars.map(c => (c.id === id ? { ...c, visible } : c)));
  }
}
