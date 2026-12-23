import { Component, signal } from '@angular/core';
import { JigTemplate } from '@awdlab/jig/api/ng';
import { JigButton } from '@awdlab/jig/button';
import { JigSkeleton } from '@awdlab/jig/skeleton';
import { JigSwipeView } from '@awdlab/jig/swipe-view';

@Component({
  selector: 'jig-demo-swipe-view-state',
  imports: [JigSwipeView, JigTemplate, JigButton, JigSkeleton],
  template: `
    <div class="mb-3 flex items-center gap-2">
      <button jigButton kind="secondary" (click)="view.step(-1)">Previous</button>
      <h3 class="flex-1 text-center font-semibold" aria-live="polite">Report {{ index() }}</h3>
      <button jigButton kind="secondary" (click)="view.step(1)">Next</button>
    </div>
    <jig-swipe-view #view class="h-64" [(index)]="index">
      <ng-template #content [jigTemplate]="view.templateTypes.content" let-index let-state="state">
        <div
          class="grid h-full grid-cols-12 items-end gap-1 rounded border border-[var(--jig-color-border)] p-3"
        >
          @for (height of barsOf(index); track $index) {
            @if (state === 'active') {
              <div
                class="rounded-t bg-[var(--jig-color-primary-500)]"
                [style.height.%]="height"
              ></div>
            } @else {
              <jig-skeleton height="30%" />
            }
          }
        </div>
      </ng-template>
    </jig-swipe-view>
  `,
  host: { class: 'block w-full max-w-sm' },
})
export class Demo_SwipeView_State {
  protected readonly index = signal(1);

  protected barsOf(index: number): number[] {
    return Array.from({ length: 12 }, (_, i) => 20 + ((Math.abs(index) * 37 + i * 53) % 80));
  }
}
