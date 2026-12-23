import { Component, computed, signal } from '@angular/core';
import { JigTemplate } from '@awdlab/jig/api/ng';
import { JigButton } from '@awdlab/jig/button';
import { JigSwipeView } from '@awdlab/jig/swipe-view';
import { JigSwitch } from '@awdlab/jig/switch';

@Component({
  selector: 'jig-demo-swipe-view-loop',
  imports: [JigSwipeView, JigTemplate, JigButton, JigSwitch],
  template: `
    <div class="mb-3 flex items-center gap-2">
      <jig-switch [(value)]="loop" [label]="'Loop'" />
      <span aria-hidden="true">Loop</span>
    </div>
    <jig-swipe-view #view [(index)]="month" [min]="0" [max]="11" [loop]="loop()">
      <ng-template #content [jigTemplate]="view.templateTypes.content" let-index>
        <div
          class="grid h-40 place-items-center rounded border border-[var(--jig-color-border)] text-2xl"
        >
          {{ months[index] }}
        </div>
      </ng-template>
    </jig-swipe-view>
    <div class="mt-3 flex items-center justify-between gap-2">
      <button jigButton kind="secondary" [disabled]="atStart()" (click)="view.step(-1)">
        Previous
      </button>
      <span aria-live="polite">{{ months[month()] }}, {{ month() + 1 }} of 12</span>
      <button jigButton kind="secondary" [disabled]="atEnd()" (click)="view.step(1)">Next</button>
    </div>
  `,
  host: { class: 'block w-full max-w-sm' },
})
export class Demo_SwipeView_Loop {
  protected readonly month = signal(11);
  protected readonly loop = signal(true);
  protected readonly atStart = computed(() => !this.loop() && this.month() === 0);
  protected readonly atEnd = computed(() => !this.loop() && this.month() === 11);
  protected readonly months = Array.from({ length: 12 }, (_, month) =>
    new Date(2026, month, 1).toLocaleDateString('en', { month: 'long' })
  );
}
