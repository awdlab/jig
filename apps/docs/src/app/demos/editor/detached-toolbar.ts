import { Component, signal } from '@angular/core';
import { JigEditor, JigEditorToolbar, type EditorTool } from '@awdlab/jig/editor';

@Component({
  imports: [JigEditor, JigEditorToolbar],
  selector: 'jig-demo-editor-detached-toolbar',
  template: `
    <header class="flex flex-wrap items-center justify-between gap-3">
      <h3 class="text-lg font-semibold">Release notes</h3>
      <jig-editor-toolbar [editor]="notes" />
    </header>
    <jig-editor
      #notes
      label="Release notes"
      placeholder="What changed?"
      [tools]="tools"
      [(value)]="html"
    />
  `,
  host: { class: 'flex w-full flex-col gap-3' },
})
export class Demo_Editor_DetachedToolbar {
  protected readonly tools: EditorTool[] = [
    'heading2',
    '|',
    'bold',
    'italic',
    'code',
    '|',
    'bulletList',
    'link',
  ];
  protected readonly html = signal<string | null>('');
}
