import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { JigEditor } from '@awdlab/jig-editor';

@Component({
  imports: [JigEditor, ReactiveFormsModule],
  selector: 'jig-demo-editor-forms',
  template: `
    <jig-editor label="Message" placeholder="Required" [formControl]="message" />
    <p class="mt-2 text-sm">
      {{ message.valid ? 'Valid' : 'Invalid: the message is required' }}
    </p>
  `,
  host: { class: 'flex w-full flex-col' },
})
export class Demo_Editor_Forms {
  protected readonly message = new FormControl<string | null>('', Validators.required);
}
