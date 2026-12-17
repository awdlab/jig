import { Component, signal } from '@angular/core';
import { JigEditor } from '@awdlab/jig/editor';

@Component({
  imports: [JigEditor],
  selector: 'jig-demo-editor-base',
  template: `
    <jig-editor label="Notes" placeholder="Write something…" class="w-full" [(value)]="html" />
    <pre class="mt-2 max-h-40 overflow-auto text-xs whitespace-pre-wrap">{{ html() }}</pre>
  `,
  host: { class: 'flex w-full flex-col' },
})
export class Demo_Editor_Base {
  protected readonly html = signal<string | null>(
    '<h2>Release notes</h2><p>The editor keeps its value as <strong>HTML</strong>.</p><ul><li>Bold, italic, lists and more</li><li>Themed like every other control</li></ul>'
  );
}
