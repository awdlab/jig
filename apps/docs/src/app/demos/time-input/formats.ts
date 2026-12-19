import { Component, signal } from '@angular/core';
import { JigInputField } from '@awdlab/jig/input-field';
import { JigTimeInput } from '@awdlab/jig/time-input';

@Component({
  selector: 'jig-demo-time-input-formats',
  imports: [JigTimeInput, JigInputField],
  template: `
    <div class="flex flex-wrap items-center gap-4">
      <jig-input-field [label]="'12-hour'" class="w-48">
        <jig-time-input [format]="'hh:mm a'" [value]="value()" (valueChange)="value.set($event)" />
      </jig-input-field>
      <jig-input-field [label]="'With seconds'" class="w-48">
        <jig-time-input
          [showSeconds]="true"
          [value]="seconds()"
          (valueChange)="seconds.set($event)"
        />
      </jig-input-field>
    </div>
    <p>{{ value() }} · {{ seconds() }}</p>
  `,
})
export class Demo_TimeInput_Formats {
  protected readonly value = signal<string | null>('21:15');
  protected readonly seconds = signal<string | null>('21:15:30');
}
