import { Component } from '@angular/core';
import { JigTemplate } from '@awdlab/jig/api/ng';
import { JigInputField } from '@awdlab/jig/input-field';
import { JigSelect } from '@awdlab/jig/select';

import { exampleData } from '../../utils/sample-data/data';

@Component({
  imports: [JigSelect, JigInputField, JigTemplate],
  selector: 'jig-demo-select-templates',
  template: `<jig-input-field>
    <jig-select #select [options]="options">
      <ng-template #item let-option [jigTemplate]="select.templateTypes.item">
        <span>🏳️{{ option?.label }}</span>
      </ng-template>
      <ng-template #group let-option [jigTemplate]="select.templateTypes.item">
        <span>🌍{{ option?.label }}</span>
      </ng-template>
      <ng-template #selectedItem let-option [jigTemplate]="select.templateTypes.item">
        <span>
          @if (option) {
            ✅{{ option.label }}
          } @else {
            &ZeroWidthSpace;
          }
        </span>
      </ng-template>
    </jig-select>
  </jig-input-field>`,
  host: { class: 'w-48' },
})
export class Demo_Select_Templates {
  protected readonly options = exampleData.items.groupedPreformatted;
}
