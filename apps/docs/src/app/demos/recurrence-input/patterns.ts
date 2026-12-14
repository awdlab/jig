import { Component, computed, signal } from '@angular/core';
import { JigInputField } from '@awdlab/jig/input-field';
import { JigRecurrenceInput, toRRule } from '@awdlab/jig/recurrence-input';

import type { RecurrenceRule } from '@awdlab/jig/recurrence-input';

@Component({
  selector: 'jig-demo-recurrence-input-patterns',
  imports: [JigRecurrenceInput, JigInputField],
  template: `
    <div class="flex flex-col gap-4">
      <jig-input-field [label]="'Monthly on the last weekday'">
        <jig-recurrence-input inline [(value)]="monthly" />
      </jig-input-field>
      <pre class="font-mono">{{ monthlyText() }}</pre>
      <jig-input-field [label]="'Yearly on the second Sunday of May'">
        <jig-recurrence-input inline [(value)]="yearly" />
      </jig-input-field>
      <pre class="font-mono">{{ yearlyText() }}</pre>
    </div>
  `,
})
export class Demo_RecurrenceInput_Patterns {
  protected readonly monthly = signal<RecurrenceRule | null>({
    start: Temporal.PlainDate.from('2026-01-30'),
    freq: 'monthly',
    pattern: { nth: -1, day: 'weekday' },
  });
  protected readonly yearly = signal<RecurrenceRule | null>({
    start: Temporal.PlainDate.from('2026-05-10'),
    freq: 'yearly',
    month: 5,
    pattern: { nth: 2, day: 'su' },
  });

  protected readonly monthlyText = computed(() => this.text(this.monthly()));
  protected readonly yearlyText = computed(() => this.text(this.yearly()));

  private text(rule: RecurrenceRule | null) {
    return rule ? toRRule(rule) : '';
  }
}
