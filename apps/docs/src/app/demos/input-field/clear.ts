import { Component, signal } from '@angular/core';
import { JigInput } from '@awdlab/jig/input';
import { JigInputField } from '@awdlab/jig/input-field';
import { JigSelect } from '@awdlab/jig/select';

@Component({
  imports: [JigInput, JigInputField, JigSelect],
  selector: 'jig-demo-input-field-clear',
  template: `
    <jig-input-field [showClearButton]="true">
      <input jigInput [value]="value()" (valueChange)="value.set($event ?? '')" />
      🥳
    </jig-input-field>
    {{ value() }}
    <jig-input-field [showClearButton]="true">
      <jig-select [options]="options" [value]="stage()" (valueChange)="stage.set($event)" />
    </jig-input-field>
  `,
})
export class Demo_InputField_Clear {
  protected readonly value = signal<string>('');
  protected readonly options = [{ value: 'lead', label: 'Lead' }];
  protected readonly stage = signal<string | null>('lead');
}
