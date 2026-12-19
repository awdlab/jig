import { Component, computed, signal } from '@angular/core';
import { JigInputField } from '@awdlab/jig/input-field';
import { JigRecurrenceInput, toRRule } from '@awdlab/jig/recurrence-input';

import type { RecurrenceRule } from '@awdlab/jig/recurrence-input';

@Component({
  selector: 'jig-demo-recurrence-input-base',
  imports: [JigRecurrenceInput, JigInputField],
  template: `
    <jig-input-field [label]="'Repeat'">
      <jig-recurrence-input [(value)]="value" />
    </jig-input-field>
    <pre>{{ text() }}</pre>
  `,
})
export class Demo_RecurrenceInput_Base {
  protected readonly value = signal<RecurrenceRule | null>({
    start: Temporal.Now.plainDateISO(),
    freq: 'weekly',
  });
  protected readonly text = computed(() => {
    const rule = this.value();
    return rule ? toRRule(rule) : 'unset';
  });
}
