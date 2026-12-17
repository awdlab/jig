import { Component, signal } from '@angular/core';
import { JigEditor, type EditorFeature, type EditorTool } from '@awdlab/jig/editor';

@Component({
  imports: [JigEditor],
  selector: 'jig-demo-editor-features',
  template: `
    <jig-editor
      label="Reply"
      placeholder="Try ## or - here: headings and lists work, but have no button"
      [tools]="tools"
      [features]="features"
      [(value)]="html"
    />
  `,
  host: { class: 'flex w-full flex-col' },
})
export class Demo_Editor_Features {
  protected readonly tools: EditorTool[] = ['bold', 'italic', 'link'];
  protected readonly features: EditorFeature[] = ['heading2', 'bulletList', 'orderedList'];
  protected readonly html = signal<string | null>('');
}
