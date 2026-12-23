import { Component, viewChild } from '@angular/core';
import { JigSwipeView } from '@awdlab/jig/swipe-view';

import { JigDocsPlayground } from '../../../utils/playground/playground';

@Component({
  selector: 'jig-docs-swipe-view-playground',
  imports: [JigSwipeView, JigDocsPlayground],
  template: `
    <jig-docs-playground [controls]="[{ componentName: 'JigSwipeView', component: component() }]">
      <jig-swipe-view #ref class="h-40 flex-1">
        <ng-template #content let-index>
          <div
            class="grid h-full place-items-center rounded border border-[var(--jig-color-border)] text-2xl"
          >
            Page {{ index }}
          </div>
        </ng-template>
      </jig-swipe-view>
    </jig-docs-playground>
  `,
})
export class JigDocsSwipeViewPlayground {
  protected readonly component = viewChild.required('ref', { read: JigSwipeView });
}
