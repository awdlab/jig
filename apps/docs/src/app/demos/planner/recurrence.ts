import { Component, computed, signal } from '@angular/core';
import { JigInputField } from '@awdlab/jig/input-field';
import { JigRecurrenceInput, type RecurrenceRule } from '@awdlab/jig/recurrence-input';
import {
  JigPlanner,
  JigPlannerHeader,
  type PlannerEvent,
  withRecurrence,
} from '@awdlab/jig-planner';

import { sampleCalendars } from './sample-data';

/** An event that repeats by a rule. */
interface SeriesEvent extends PlannerEvent {
  rule?: RecurrenceRule;
}

/** Expands every event with a `rule` into one event per occurrence in the visible range. */
const recurrence = withRecurrence({ ruleOf: item => (item as SeriesEvent).rule });

@Component({
  imports: [JigPlanner, JigPlannerHeader, JigRecurrenceInput, JigInputField],
  selector: 'jig-demo-planner-recurrence',
  template: `
    <jig-input-field class="max-w-md" [label]="'Gym repeats'">
      <jig-recurrence-input [(value)]="rule" />
    </jig-input-field>
    <jig-planner-header [planner]="planner" [views]="['week', 'month']" />
    <jig-planner
      #planner
      class="min-h-0 flex-1"
      [items]="items()"
      [calendars]="calendars"
      [features]="[recurrence]"
    />
  `,
  host: { class: 'flex h-[640px] w-full flex-col gap-2' },
})
export class Demo_Planner_Recurrence {
  protected readonly calendars = sampleCalendars;
  protected readonly recurrence = recurrence;
  private readonly _start = Temporal.Now.zonedDateTimeISO().with({
    hour: 18,
    minute: 0,
    second: 0,
    millisecond: 0,
    microsecond: 0,
    nanosecond: 0,
  });
  protected readonly rule = signal<RecurrenceRule | null>({
    start: this._start,
    freq: 'weekly',
    byDay: ['mo', 'we', 'fr'],
  });
  protected readonly items = computed<SeriesEvent[]>(() => {
    const rule = this.rule();
    const start = rule?.start ?? this._start;
    return [
      {
        id: 'gym',
        type: 'event',
        calendarId: 'me',
        title: 'Gym',
        start,
        end: 'timeZoneId' in start ? start.add({ hours: 1 }) : undefined,
        rule: rule ?? undefined,
      },
    ];
  });
}
