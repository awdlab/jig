import { Component, signal } from '@angular/core';
import { injectThemeControlKinds } from '@awdlab/jig/api/ng';
import { JigButton } from '@awdlab/jig/button';
import { JigSwitch } from '@awdlab/jig/switch';

@Component({
  selector: 'jig-demo-button-loading',
  imports: [JigButton, JigSwitch],
  template: `
    <div class="flex flex-col gap-4">
      <div class="flex items-center gap-2">
        <jig-switch label="Loading" [(value)]="loading" />
        Loading
      </div>
      <div class="flex flex-wrap items-center gap-2">
        @for (kind of kinds(); track $index) {
          <button jigButton [kind]="kind" [jigButtonLoading]="loading()" [disabled]="loading()">
            {{ kind === 'icon' ? '👽' : kind }}
          </button>
        }
      </div>
    </div>
  `,
})
export class Demo_Button_Loading {
  protected readonly kinds = injectThemeControlKinds('button');
  protected readonly loading = signal(true);
}
