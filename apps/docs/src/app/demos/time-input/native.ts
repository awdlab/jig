import { Component, signal } from '@angular/core';
import { JigInputField } from '@awdlab/jig/input-field';
import { JigTimeInput } from '@awdlab/jig/time-input';

@Component({
  selector: 'jig-demo-time-input-native',
  imports: [JigTimeInput, JigInputField],
  template: `
    <div class="flex flex-wrap items-center gap-4">
      <jig-input-field [label]="'Always native'" class="w-48">
        <jig-time-input [native]="'always'" [value]="value()" (valueChange)="value.set($event)" />
      </jig-input-field>
      <jig-input-field [label]="'Never native'" class="w-48">
        <jig-time-input [native]="'never'" [value]="value()" (valueChange)="value.set($event)" />
      </jig-input-field>
    </div>
    {{ value() }}
  `,
})
export class Demo_TimeInput_Native {
  protected readonly value = signal<string | null>('14:00');
}
