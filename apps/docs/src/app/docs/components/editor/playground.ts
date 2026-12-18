import { Component, viewChild } from '@angular/core';
import { JigEditor } from '@awdlab/jig/editor';

import { JigDocsPlayground } from '../../../utils/playground/playground';

@Component({
  selector: 'jig-docs-editor-playground',
  imports: [JigEditor, JigDocsPlayground],
  template: `
    <jig-docs-playground [controls]="[{ componentName: 'JigEditor', component: component() }]">
      <jig-editor #ref class="w-full" label="Playground" placeholder="Write something…" />
    </jig-docs-playground>
  `,
})
export class JigDocsEditorPlayground {
  protected readonly component = viewChild.required('ref', { read: JigEditor });
}
