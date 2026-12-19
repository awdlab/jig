import { DatePipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { JigCalendar } from '@awdlab/jig/calendar';
import { JigInputField } from '@awdlab/jig/input-field';

@Component({
  selector: 'jig-demo-calendar-native',
  imports: [JigCalendar, JigInputField, DatePipe],
  template: `
    <div class="flex flex-wrap items-center gap-4">
      <jig-input-field [label]="'Date'" class="w-56">
        <jig-calendar [native]="'always'" [value]="value()" (valueChange)="value.set($event)" />
      </jig-input-field>
      <jig-input-field [label]="'Date and time'" class="w-64">
        <jig-calendar
          [native]="'always'"
          [showTime]="true"
          [value]="value()"
          (valueChange)="value.set($event)"
        />
      </jig-input-field>
    </div>
    {{ value() | date: 'medium' }}
  `,
})
export class Demo_Calendar_Native {
  protected readonly value = signal<Date | null>(new Date());
}
