import { Component, signal, viewChild } from '@angular/core';
import { JigInputField } from '@awdlab/jig/input-field';
import { JigTimeInput } from '@awdlab/jig/time-input';

import { JigDocsPlayground } from '../../../utils/playground/playground';

@Component({
  selector: 'jig-docs-time-input-playground',
  imports: [JigTimeInput, JigInputField, JigDocsPlayground],
  template: `
    <jig-docs-playground [controls]="[{ componentName: 'JigTimeInput', component: component() }]">
      <jig-input-field>
        <jig-time-input #ref [value]="value()" (valueChange)="value.set($event)" />
      </jig-input-field>
    </jig-docs-playground>
  `,
})
export class JigDocsTimeInputPlayground {
  protected readonly component = viewChild.required('ref', { read: JigTimeInput });
  protected readonly value = signal<string | null>('09:30');
}
