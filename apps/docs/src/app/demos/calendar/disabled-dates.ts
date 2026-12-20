import { DatePipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { JigCalendar } from '@awdlab/jig/calendar';
import { JigInputField } from '@awdlab/jig/input-field';

@Component({
  selector: 'jig-demo-calendar-disabled-dates',
  imports: [JigCalendar, JigInputField, DatePipe],
  template: `
    <jig-input-field>
      <jig-calendar
        [inputId]="'disabled-dates-input'"
        [disabledDates]="isWeekend"
        [value]="value()"
        (valueChange)="value.set($event)"
      />
    </jig-input-field>
    {{ value() | date: 'fullDate' }}
  `,
})
export class Demo_Calendar_DisabledDates {
  protected readonly isWeekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6;
  protected readonly value = signal<Date | null>(null);
}
