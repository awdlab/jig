import { Component, signal } from '@angular/core';
import { JigEditor } from '@awdlab/jig/editor';

@Component({
  imports: [JigEditor],
  selector: 'jig-demo-editor-markdown',
  template: `
    <jig-editor label="Notes" format="markdown" class="w-full" [(value)]="markdown" />
    <pre class="mt-2 max-h-40 overflow-auto text-xs whitespace-pre-wrap">{{ markdown() }}</pre>
  `,
  host: { class: 'flex w-full flex-col' },
})
export class Demo_Editor_Markdown {
  protected readonly markdown = signal<string | null>(
    '## Cold storage\n\nKeep the **outer door** closed. Target:\n\n- Fridge at 4 °C\n- Freezer below:\n\n\\- 18 °C'
  );
}
