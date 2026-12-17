import { Component } from '@angular/core';
import { JigTemplate } from '@awdlab/jig/api/ng';
import { JigTree } from '@awdlab/jig/tree';

import { fileTree } from './sample-data';

@Component({
  imports: [JigTree, JigTemplate],
  selector: 'jig-demo-tree-templates',
  template: `
    <jig-tree #tree [items]="items" style="display: block; height: 300px;">
      <ng-template
        #item
        let-item
        let-hasChildren="hasChildren"
        let-expanded="expanded"
        [jigTemplate]="tree.templateTypes.item"
      >
        <span>{{ hasChildren ? (expanded ? '📂' : '📁') : '📄' }} {{ item?.label }}</span>
      </ng-template>
    </jig-tree>
  `,
})
export class Demo_Tree_Templates {
  protected readonly items = fileTree;
}
