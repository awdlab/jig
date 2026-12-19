import { Component, computed, signal } from '@angular/core';
import { JigInputField } from '@awdlab/jig/input-field';
import { JigRecurrenceInput, parseRRule, toRRule } from '@awdlab/jig/recurrence-input';

import type { RecurrenceRule } from '@awdlab/jig/recurrence-input';

@Component({
  selector: 'jig-demo-recurrence-input-rrule',
  imports: [JigRecurrenceInput, JigInputField],
  template: `
    <div class="flex flex-col gap-3">
      <jig-input-field [label]="'Repeat'">
        <jig-recurrence-input [value]="value()" (valueChange)="setRule($event)" />
      </jig-input-field>
      <textarea
        class="font-mono"
        rows="3"
        aria-label="RRULE"
        [value]="text()"
        (input)="setText($any($event.target).value)"
      ></textarea>
      @if (unsupported().length) {
        <ul>
          @for (u of unsupported(); track u) {
            <li>Unsupported: {{ u }}</li>
          }
        </ul>
      }
    </div>
  `,
})
export class Demo_RecurrenceInput_Rrule {
  protected readonly value = signal<RecurrenceRule | null>(null);
  protected readonly text = signal('DTSTART;VALUE=DATE:20260105\nRRULE:FREQ=WEEKLY;BYDAY=MO,WE');
  protected readonly unsupported = signal<readonly string[]>([]);

  constructor() {
    this.setText(this.text());
  }

  protected setRule(rule: RecurrenceRule | null) {
    this.value.set(rule);
    this.unsupported.set([]);
    if (rule) this.text.set(toRRule(rule));
  }

  protected setText(text: string) {
    this.text.set(text);
    try {
      const result = parseRRule(text);
      this.unsupported.set(result.ok ? [] : result.unsupported);
      if (result.ok) this.value.set(result.rule);
    } catch (e) {
      this.unsupported.set([e instanceof Error ? e.message : 'Invalid RRULE']);
    }
  }
}
