import { Component, computed, signal } from '@angular/core';
import { JigRecurrenceInput, toRRule } from '@awdlab/jig/recurrence-input';

import type { RecurrenceRule } from '@awdlab/jig/recurrence-input';

@Component({
  selector: 'jig-demo-recurrence-input-patterns',
  imports: [JigRecurrenceInput],
  template: `
    <div class="flex flex-col gap-6">
      <div>
        <p id="patterns-monthly" class="mb-2">Monthly on the last weekday</p>
        <jig-recurrence-input inline labelledBy="patterns-monthly" [(value)]="monthly" />
        <pre class="mt-2 font-mono">{{ monthlyText() }}</pre>
      </div>
      <div>
        <p id="patterns-yearly" class="mb-2">Yearly on the second Sunday of May</p>
        <jig-recurrence-input inline labelledBy="patterns-yearly" [(value)]="yearly" />
        <pre class="mt-2 font-mono">{{ yearlyText() }}</pre>
      </div>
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
