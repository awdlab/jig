import { Component } from '@angular/core';
import { JigInputField } from '@awdlab/jig/input-field';
import { JigTimeInput } from '@awdlab/jig/time-input';

@Component({
  selector: 'jig-demo-time-input-states',
  imports: [JigTimeInput, JigInputField],
  template: `
    Readonly:
    <jig-input-field>
      <jig-time-input [value]="'12:30'" readonly />
    </jig-input-field>
    Disabled:
    <jig-input-field>
      <jig-time-input [value]="'12:30'" disabled />
    </jig-input-field>
    Invalid:
    <jig-input-field>
      <jig-time-input [value]="'12:30'" [invalidOn]="'immediate'" invalid />
    </jig-input-field>
    Invalid, native:
    <jig-input-field>
      <jig-time-input [value]="'12:30'" [native]="'always'" [invalidOn]="'immediate'" invalid />
    </jig-input-field>
  `,
  host: { class: 'w-48' },
})
export class Demo_TimeInput_States {}
