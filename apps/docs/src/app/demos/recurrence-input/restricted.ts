import { Component } from '@angular/core';
import { JigInputField } from '@awdlab/jig/input-field';
import { JigRecurrenceInput } from '@awdlab/jig/recurrence-input';

@Component({
  selector: 'jig-demo-recurrence-input-restricted',
  imports: [JigRecurrenceInput, JigInputField],
  template: `
    <jig-input-field [label]="'Repeat'">
      <jig-recurrence-input [frequencies]="['daily', 'weekly']" [endModes]="['never', 'count']" />
    </jig-input-field>
  `,
})
export class Demo_RecurrenceInput_Restricted {}
