import { Component, signal } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { JigErrors } from '@awdlab/jig/errors';
import { JigHint } from '@awdlab/jig/hint';
import { JigInputField } from '@awdlab/jig/input-field';
import { JigTimeInput } from '@awdlab/jig/time-input';

@Component({
  selector: 'jig-demo-time-input-validation',
  imports: [FormField, JigErrors, JigHint, JigInputField, JigTimeInput],
  template: `
    <jig-input-field [label]="'Reminder'" [labelKind]="'on'">
      <jig-time-input
        [formField]="reminderForm.time"
        jigErrors
        jigErrorsShowOn="always"
        [jigErrorsHint]="hint"
      />
    </jig-input-field>
    <jig-hint #hint />
  `,
  host: { class: 'w-56' },
})
export class Demo_TimeInput_Validation {
  protected readonly model = signal<{ time: string | null }>({ time: null });
  protected readonly reminderForm = form(this.model, path => {
    required(path.time);
  });
}
