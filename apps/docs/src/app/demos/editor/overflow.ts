import { Component, signal } from '@angular/core';
import { JigEditor } from '@awdlab/jig/editor';

@Component({
  imports: [JigEditor],
  selector: 'jig-demo-editor-overflow',
  template: `
    <jig-editor
      class="max-w-md"
      label="Summary"
      placeholder="The tools that don't fit sit behind …"
      toolbarOverflow="popover"
      [(value)]="html"
    />
  `,
  host: { class: 'flex w-full flex-col' },
})
export class Demo_Editor_Overflow {
  protected readonly html = signal<string | null>('');
}
