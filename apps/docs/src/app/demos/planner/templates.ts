import { Component } from '@angular/core';
import { JigPlanner, JigPlannerItemType } from '@awdlab/jig-planner';

import { sampleCalendars, sampleItems } from './sample-data';

@Component({
  imports: [JigPlanner, JigPlannerItemType],
  selector: 'jig-demo-planner-templates',
  template: `
    <jig-planner class="h-full" [items]="items" [calendars]="calendars">
      <ng-template #dayHeader let-day let-today="today" let-weekday="weekday">
        <div class="flex flex-col items-center py-1" [class.font-bold]="today">
          <span class="text-xs uppercase opacity-70">{{ weekday }}</span>
          <span class="text-lg">{{ day.day }}</span>
          <span class="text-xs opacity-70">{{ countOn(day) }} items</span>
        </div>
      </ng-template>
      <ng-template
        jigPlannerItemType="event"
        jigPlannerItemTypePlacement="timed"
        let-item
        let-time="timeLabel"
        let-calendar="calendar"
      >
        <div class="flex h-full flex-col gap-0.5 overflow-hidden px-1.5 py-1 text-xs">
          <span class="truncate font-semibold">{{ item.title }}</span>
          <span class="truncate opacity-75">{{ time }}</span>
          <span class="mt-auto truncate text-[0.6875rem] uppercase tracking-wide opacity-60">
            {{ calendar?.name }}
          </span>
        </div>
      </ng-template>
    </jig-planner>
  `,
  host: { class: 'block h-[560px] w-full' },
})
export class Demo_Planner_Templates {
  protected readonly calendars = sampleCalendars;
  protected readonly items = sampleItems();

  protected countOn(day: Temporal.PlainDate): number {
    const timeZone = Temporal.Now.timeZoneId();
    return this.items.filter(item => {
      const value = item.type === 'event' ? item.start : item.due;
      const date = 'timeZoneId' in value ? value.withTimeZone(timeZone).toPlainDate() : value;
      return date.equals(day);
    }).length;
  }
}
