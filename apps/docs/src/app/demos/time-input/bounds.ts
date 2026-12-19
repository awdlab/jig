import { Component, signal } from '@angular/core';
import { JigHint } from '@awdlab/jig/hint';
import { JigInputField } from '@awdlab/jig/input-field';
import { JigTimeInput } from '@awdlab/jig/time-input';

@Component({
  selector: 'jig-demo-time-input-bounds',
  imports: [JigTimeInput, JigInputField, JigHint],
  template: `
    <jig-input-field [label]="'Opening hours'" class="w-48">
      <jig-time-input
        [min]="'08:00'"
        [max]="'18:00'"
        [describedBy]="hint.controlId()"
        [value]="value()"
        (valueChange)="value.set($event)"
      />
    </jig-input-field>
    <jig-hint #hint>Between 08:00 and 18:00</jig-hint>
    {{ value() }}
  `,
})
export class Demo_TimeInput_Bounds {
  protected readonly value = signal<string | null>(null);
}
