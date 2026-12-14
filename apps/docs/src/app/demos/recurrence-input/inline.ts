import { Component } from '@angular/core';
import { JigRecurrenceInput } from '@awdlab/jig/recurrence-input';

@Component({
  selector: 'jig-demo-recurrence-input-inline',
  imports: [JigRecurrenceInput],
  template: ` <jig-recurrence-input [inline]="true" /> `,
})
export class Demo_RecurrenceInput_Inline {}
