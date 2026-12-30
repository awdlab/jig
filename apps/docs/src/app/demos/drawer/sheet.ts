import { Component, signal } from '@angular/core';
import { JigButton } from '@awdlab/jig/button';
import { JigDrawer } from '@awdlab/jig/drawer';

@Component({
  imports: [JigDrawer, JigButton],
  selector: 'jig-demo-drawer-sheet',
  template: `<button jigButton (click)="open.set(true)">Open Sheet</button>
    <jig-drawer
      header="Delete message?"
      position="bottom"
      size="auto"
      fullscreen="false"
      [modal]="true"
      [open]="open()"
      (openChange)="open.set($event)"
    >
      <p>The message is removed for everyone in this conversation.</p>
      <ng-template #footer>
        <button jigButton (click)="open.set(false)">Delete</button>
      </ng-template>
    </jig-drawer>`,
})
export class Demo_Drawer_Sheet {
  protected readonly open = signal(false);
}
