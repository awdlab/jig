import { Component } from '@angular/core';
import { JigEditor } from '@awdlab/jig-editor';

@Component({
  imports: [JigEditor],
  selector: 'jig-demo-editor-states',
  template: `
    <jig-editor
      label="Read-only"
      readonly
      value="<p>You can select and copy this, but not edit it.</p>"
    />
    <jig-editor label="Disabled" disabled value="<p>This editor is disabled.</p>" />
  `,
  host: { class: 'flex w-full flex-col gap-4' },
})
export class Demo_Editor_States {}
