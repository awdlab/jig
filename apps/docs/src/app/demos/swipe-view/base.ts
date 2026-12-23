import { Component, computed, signal } from '@angular/core';
import { JigTemplate } from '@awdlab/jig/api/ng';
import { JigButton } from '@awdlab/jig/button';
import { JigSwipeView } from '@awdlab/jig/swipe-view';

@Component({
  selector: 'jig-demo-swipe-view-base',
  imports: [JigSwipeView, JigTemplate, JigButton],
  template: `
    <div class="mb-3 flex items-center gap-2">
      <button jigButton kind="secondary" (click)="view.step(-1)">Previous</button>
      <h3 class="flex-1 text-center font-semibold" aria-live="polite">{{ title() }}</h3>
      <button jigButton kind="secondary" (click)="view.step(1)">Next</button>
    </div>
    <jig-swipe-view #view [(index)]="week">
      <ng-template #content [jigTemplate]="view.templateTypes.content" let-index>
        <ul class="flex flex-col gap-1">
          @for (day of daysOf(index); track day) {
            <li class="rounded border border-[var(--jig-color-border)] px-3 py-2">{{ day }}</li>
          }
        </ul>
      </ng-template>
    </jig-swipe-view>
  `,
  host: { class: 'block w-full max-w-sm' },
})
export class Demo_SwipeView_Base {
  /** Weeks from the current one. */
  protected readonly week = signal(0);
  protected readonly title = computed(() => {
    const week = this.week();
    return week === 0 ? 'This week' : `${Math.abs(week)} weeks ${week > 0 ? 'ahead' : 'ago'}`;
  });

  protected daysOf(week: number): string[] {
    const today = new Date();
    const monday = today.getDate() - ((today.getDay() + 6) % 7) + week * 7;
    return Array.from({ length: 5 }, (_, i) =>
      new Date(today.getFullYear(), today.getMonth(), monday + i).toLocaleDateString('en', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      })
    );
  }
}
