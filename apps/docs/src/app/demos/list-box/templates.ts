import { Component } from '@angular/core';
import { JigTemplate } from '@awdlab/jig/api/ng';
import { JigListBox } from '@awdlab/jig/list-box';

import { exampleData } from '../../utils/sample-data/data';

@Component({
  imports: [JigListBox, JigTemplate],
  selector: 'jig-demo-list-box-templates',
  template: `<jig-list-box #listBox [items]="items" style="display: block; height: 300px;">
    <ng-template #item let-option [jigTemplate]="listBox.templateTypes.item">
      <span>🏳️{{ option?.label }}</span>
    </ng-template>
    <ng-template #group let-option [jigTemplate]="listBox.templateTypes.item">
      <span>🌍{{ option?.label }}</span>
    </ng-template>
  </jig-list-box>`,
})
export class Demo_ListBox_Templates {
  protected readonly items = exampleData.items.groupedPreformatted;
}
