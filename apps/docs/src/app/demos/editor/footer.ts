import { Component, DestroyRef, inject, signal } from '@angular/core';
import { JigTemplate } from '@awdlab/jig/api/ng';
import { JigKbd } from '@awdlab/jig/kbd';
import { JigEditor } from '@awdlab/jig/editor';

import type { Editor } from '@tiptap/core';

@Component({
  imports: [JigEditor, JigKbd, JigTemplate],
  selector: 'jig-demo-editor-footer',
  template: `
    <jig-editor #notes label="Release notes" [(value)]="html" (valueChange)="changed()">
      <ng-template #footer let-editor let-words="words" [jigTemplate]="notes.templateTypes.footer">
        <span class="flex items-center gap-1.5">
          <span
            class="size-2 rounded-full"
            [style.background]="
              saving()
                ? 'var(--jig-color-warning-500, orange)'
                : 'var(--jig-color-success-500, green)'
            "
          ></span>
          {{ saving() ? 'Saving…' : 'Saved' }} · {{ words }} words
        </span>
        @let current = block(editor);
        <span class="ms-auto flex items-center gap-1.5">
          <jig-kbd [shortcut]="current.shortcut" />
          {{ current.name }}
        </span>
      </ng-template>
    </jig-editor>
  `,
  host: { class: 'flex w-full flex-col' },
})
export class Demo_Editor_Footer {
  protected readonly html = signal<string | null>(
    '<h2>Sprint 14</h2><p>The planner now supports <strong>recurring items</strong>.</p><ul><li>Drag to reschedule</li><li>Keyboard shortcuts for every view</li></ul>'
  );
  protected readonly saving = signal(false);
  private _timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this._timer));
  }

  protected changed() {
    this.saving.set(true);
    clearTimeout(this._timer);
    this._timer = setTimeout(() => this.saving.set(false), 800);
  }

  protected block(editor: Editor | null): { shortcut: string; name: string } {
    const level = [1, 2, 3].find(level => editor?.isActive('heading', { level }));
    return level
      ? { shortcut: `mod+alt+${level}`, name: `Heading ${level}` }
      : { shortcut: 'mod+alt+0', name: 'Paragraph' };
  }
}
