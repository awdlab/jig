import { Component, signal } from '@angular/core';
import { JigButton } from '@awdlab/jig/button';
import { JigEditor, type EditorTool } from '@awdlab/jig/editor';
import { JigIcon } from '@awdlab/jig/icon';

@Component({
  imports: [JigEditor, JigButton, JigIcon],
  selector: 'jig-demo-editor-custom-toolbar',
  template: `
    <jig-editor label="Note" placeholder="Write a note…" [tools]="tools" [(value)]="html">
      <ng-template #toolbar let-tools>
        <div class="flex flex-wrap gap-1 p-2" role="toolbar" aria-label="Formatting">
          @for (tool of tools; track $index) {
            @if (tool !== '|') {
              <button
                jigButton
                type="button"
                [kind]="tool.active ? 'primary' : 'text'"
                [disabled]="!tool.enabled"
                [attr.aria-pressed]="tool.active"
                (mousedown)="$event.preventDefault()"
                (click)="tool.run($event)"
              >
                <jig-icon [icon]="tool.icon" />
                {{ tool.name }}
              </button>
            }
          }
        </div>
      </ng-template>
    </jig-editor>
  `,
  host: { class: 'flex w-full flex-col' },
})
export class Demo_Editor_CustomToolbar {
  protected readonly tools: EditorTool[] = ['bold', 'italic', 'bulletList', 'link'];
  protected readonly html = signal<string | null>('');
}
