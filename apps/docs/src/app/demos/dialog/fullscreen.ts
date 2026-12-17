import { Component, signal } from '@angular/core';
import { JigButton } from '@awdlab/jig/button';
import { JigDialog } from '@awdlab/jig/dialog';

@Component({
  selector: 'jig-demo-dialog-fullscreen',
  imports: [JigDialog, JigButton],
  template: `<button jigButton (click)="open.set(true)">Open Fullscreen Dialog</button>
    <jig-dialog
      [title]="'Terms updated'"
      [open]="open()"
      [fullscreen]="true"
      [closeButton]="false"
      [closeBy]="'none'"
      (openChange)="open.set($event)"
      [footerButtons]="[{ label: 'Understood', kind: 'primary', value: true }]"
      (buttonClicked)="open.set(false)"
    >
      Please read the new terms. This dialog has no close button and ignores Escape, so the footer
      button is the only way out.
    </jig-dialog>`,
})
export class Demo_Dialog_Fullscreen {
  protected readonly open = signal(false);
}
