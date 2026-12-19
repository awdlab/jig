import { Component, signal } from '@angular/core';
import { JigInputField } from '@awdlab/jig/input-field';
import { JigTimeInput } from '@awdlab/jig/time-input';

@Component({
  selector: 'jig-demo-time-input-base',
  imports: [JigTimeInput, JigInputField],
  template: `
    <jig-input-field [label]="'Start'" class="w-48">
      <jig-time-input [value]="value()" (valueChange)="value.set($event)" />
    </jig-input-field>
    {{ value() }}
  `,
})
export class Demo_TimeInput_Base {
  protected readonly value = signal<string | null>('09:30');
}
