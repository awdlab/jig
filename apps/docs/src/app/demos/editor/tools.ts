import { Component, signal } from '@angular/core';
import { JigEditor, type EditorTool } from '@awdlab/jig-editor';

@Component({
  imports: [JigEditor],
  selector: 'jig-demo-editor-tools',
  template: `
    <jig-editor label="Comment" placeholder="Leave a comment…" [tools]="tools" [(value)]="html" />
  `,
  host: { class: 'flex w-full flex-col' },
})
export class Demo_Editor_Tools {
  protected readonly tools: EditorTool[] = [
    'bold',
    'italic',
    'link',
    '|',
    'bulletList',
    'orderedList',
  ];
  protected readonly html = signal<string | null>('');
}
