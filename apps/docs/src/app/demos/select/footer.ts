import { Component, signal } from '@angular/core';
import { JigButton } from '@awdlab/jig/button';
import { JigInputField } from '@awdlab/jig/input-field';
import { JigSelect } from '@awdlab/jig/select';

import type { JigItem } from '@awdlab/jig/api';

@Component({
  imports: [JigSelect, JigInputField, JigButton],
  selector: 'jig-demo-select-footer',
  template: `
    <jig-input-field>
      <jig-select #select [multiple]="true" [options]="options()" [(value)]="value">
        <ng-template #footer>
          <div class="p-1">
            <button jigButton kind="text" class="w-full" (click)="add(); select.hide()">
              Add tag…
            </button>
          </div>
        </ng-template>
      </jig-select>
    </jig-input-field>
  `,
  host: { class: 'w-48' },
})
export class Demo_Select_Footer {
  protected readonly options = signal<JigItem<unknown, string>[]>([
    { label: 'Bug', value: 'bug' },
    { label: 'Feature', value: 'feature' },
    { label: 'Docs', value: 'docs' },
  ]);
  protected readonly value = signal<string[] | null>(['bug']);

  protected add() {
    const n = this.options().length + 1;
    this.options.update(o => [...o, { label: `Tag ${n}`, value: `tag-${n}` }]);
  }
}
