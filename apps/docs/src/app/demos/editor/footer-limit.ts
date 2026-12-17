import { Component, signal } from '@angular/core';
import { JigTemplate } from '@awdlab/jig/api/ng';
import { JigEditor } from '@awdlab/jig-editor';

@Component({
  imports: [JigEditor, JigTemplate],
  selector: 'jig-demo-editor-footer-limit',
  template: `
    <ng-template #counter let-characters="characters" [jigTemplate]="post.templateTypes.footer">
      <span
        class="ms-auto tabular-nums"
        [style.color]="characters > limit ? 'var(--jig-color-error-600, red)' : null"
      >
        {{ characters }} / {{ limit }}
      </span>
    </ng-template>
    <jig-editor
      #post
      label="Post"
      placeholder="What's new?"
      [tools]="tools"
      [templateFooter]="counter"
      [(value)]="html"
    />
  `,
  host: { class: 'flex w-full flex-col' },
})
export class Demo_Editor_FooterLimit {
  protected readonly limit = 280;
  protected readonly tools = ['bold', 'italic', 'link'] as const;
  protected readonly html = signal<string | null>(
    '<p>Footers get the word and character count, so a limit is one template away.</p>'
  );
}
