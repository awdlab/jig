import { Component, computed, signal } from '@angular/core';
import { JigCalendar } from '@awdlab/jig/calendar';
import { JigInputField } from '@awdlab/jig/input-field';
import { JigRecurrenceInput } from '@awdlab/jig/recurrence-input';

import type { RecurrenceRule } from '@awdlab/jig/recurrence-input';

@Component({
  selector: 'jig-demo-recurrence-input-event-form',
  imports: [JigRecurrenceInput, JigCalendar, JigInputField],
  template: `
    <div class="flex flex-col gap-3">
      <jig-input-field [label]="'Date'">
        <jig-calendar [value]="date()" (valueChange)="setDate($event)" />
      </jig-input-field>
      <jig-input-field [label]="'Repeat'">
        <jig-recurrence-input [(value)]="value" [hideStart]="true" />
      </jig-input-field>
    </div>
  `,
})
export class Demo_RecurrenceInput_EventForm {
  protected readonly value = signal<RecurrenceRule | null>({
    start: Temporal.Now.plainDateISO(),
    freq: 'daily',
  });
  protected readonly date = computed(() => {
    const s = this.value()?.start as Temporal.PlainDate | undefined;
    return s ? new Date(s.year, s.month - 1, s.day) : null;
  });

  protected setDate(d: Date | null) {
    const rule = this.value();
    if (!d || !rule) return;
    const start = Temporal.PlainDate.from({
      year: d.getFullYear(),
      month: d.getMonth() + 1,
      day: d.getDate(),
    });
    this.value.set({ ...rule, start });
  }
}
