import { Component, signal } from '@angular/core';
import {
  JigPlanner,
  JigPlannerHeader,
  applyPlannerEdit,
  type PlannerEvent,
  type PlannerItemMovedEvent,
  type PlannerItemResizedEvent,
  type PlannerSlotEvent,
  type PlannerTask,
} from '@awdlab/jig/planner';

import { sampleCalendars, sampleItems } from './sample-data';

type Item = PlannerEvent | PlannerTask;

@Component({
  imports: [JigPlanner, JigPlannerHeader],
  selector: 'jig-demo-planner-editing',
  template: `
    <jig-planner-header [planner]="planner" />
    <jig-planner
      #planner
      class="min-h-0 flex-1"
      [items]="items()"
      [calendars]="calendars"
      (itemMoved)="onMoved($event)"
      (itemResized)="onResized($event)"
      (rangeSelected)="onCreate($event)"
      (itemClicked)="log.set('Clicked ' + $event.item.title)"
    />
    <p class="text-sm opacity-75" aria-live="polite">{{ log() }}</p>
  `,
  host: { class: 'flex h-[660px] w-full flex-col gap-2' },
})
export class Demo_Planner_Editing {
  protected readonly calendars = sampleCalendars;
  protected readonly items = signal<Item[]>(sampleItems());
  protected readonly log = signal('Drag, resize or select a range to create an event.');
  private _created = 0;

  protected onMoved(event: PlannerItemMovedEvent<Item>): void {
    this.items.update(items => applyPlannerEdit(items, event));
    this.log.set(`Moved ${event.item.title}`);
  }

  protected onResized(event: PlannerItemResizedEvent<Item>): void {
    this.items.update(items => applyPlannerEdit(items, event));
    this.log.set(`Resized ${event.item.title}`);
  }

  protected onCreate(event: PlannerSlotEvent): void {
    const id = `new-${++this._created}`;
    const item: PlannerEvent = {
      id,
      type: 'event',
      calendarId: event.calendarId ?? 'work',
      title: `New event ${this._created}`,
      start: event.start,
      end: event.end,
    };
    this.items.update(items => [...items, item]);
    this.log.set(`Created ${item.title}`);
  }
}
