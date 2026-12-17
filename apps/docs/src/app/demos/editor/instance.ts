import { Component, viewChild } from '@angular/core';
import { JigButton } from '@awdlab/jig/button';
import { JigEditor } from '@awdlab/jig/editor';

@Component({
  imports: [JigEditor, JigButton],
  selector: 'jig-demo-editor-instance',
  template: `
    <div class="flex gap-2">
      <button jigButton kind="secondary" (click)="insertSignature()">Insert signature</button>
      <button jigButton kind="text" (click)="clear()">Clear</button>
    </div>
    <jig-editor #editor label="Message" placeholder="Write a message…" [tools]="tools" />
  `,
  host: { class: 'flex w-full flex-col gap-3' },
})
export class Demo_Editor_Instance {
  protected readonly editor = viewChild.required(JigEditor);
  protected readonly tools = ['bold', 'italic', 'link'] as const;

  protected insertSignature() {
    this.editor().instance()?.chain().focus('end').insertContent('<p>Best,<br>Sam</p>').run();
  }

  protected clear() {
    this.editor().instance()?.commands.clearContent(true);
  }
}
