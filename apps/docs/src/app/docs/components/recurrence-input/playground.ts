import { Component, viewChild } from '@angular/core';
import { JigInputField } from '@awdlab/jig/input-field';
import { JigRecurrenceInput } from '@awdlab/jig/recurrence-input';

import { JigDocsPlayground } from '../../../utils/playground/playground';

@Component({
  selector: 'jig-docs-recurrence-input-playground',
  imports: [JigRecurrenceInput, JigInputField, JigDocsPlayground],
  template: `
    <jig-docs-playground
      #playground
      [controls]="[{ componentName: 'JigRecurrenceInput', component: component() }]"
    >
      @if (playground.values().JigRecurrenceInput?.inline) {
        <jig-recurrence-input #ref />
      } @else {
        <jig-input-field [label]="'Repeat'">
          <jig-recurrence-input #ref />
        </jig-input-field>
      }
    </jig-docs-playground>
  `,
})
export class JigDocsRecurrenceInputPlayground {
  protected readonly component = viewChild('ref', { read: JigRecurrenceInput });
}
