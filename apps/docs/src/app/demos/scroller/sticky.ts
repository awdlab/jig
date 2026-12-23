import { Component } from '@angular/core';
import { JigTemplate } from '@awdlab/jig/api/ng';
import { JigScroller, JigScrollerItem } from '@awdlab/jig/scroller';

import { exampleData } from '../../utils/sample-data/data';

@Component({
  imports: [JigScroller, JigTemplate, JigScrollerItem],
  selector: 'jig-demo-scroller-sticky',
  template: `
    <jig-scroller
      #scroller
      focusable
      label="Grouped items"
      style="height: 300px"
      [items]="items"
      [fieldSticky]="'items'"
    >
      <ng-template #item [jigTemplate]="scroller.templateTypes.item" let-item>
        <span [jigScrollerItem]="item">
          {{ item.label }}
        </span>
      </ng-template>
    </jig-scroller>
  `,
})
export class Demo_Scroller_Sticky {
  protected readonly items = exampleData.items.flatGrouped;
}
