import { Component, inject, Injector, signal } from '@angular/core';
import { JigButton } from '@awdlab/jig/button';
import { createDialog, JigDialog } from '@awdlab/jig/dialog';
import { JigInput } from '@awdlab/jig/input';
import { JigInputField } from '@awdlab/jig/input-field';

@Component({
  selector: 'jig-demo-dialog-before-close',
  imports: [JigDialog, JigButton, JigInput, JigInputField],
  template: `<button jigButton (click)="open.set(true)">Edit entry</button>
    <jig-dialog
      title="Edit entry"
      modal
      [(open)]="open"
      [beforeClose]="confirmDiscard"
      [size]="{ width: '400px', maxWidth: '90vw' }"
      (closed)="text.set('')"
    >
      <jig-input-field label="Text">
        <input jigInput autofocus [(value)]="text" />
      </jig-input-field>
    </jig-dialog>`,
})
export class Demo_Dialog_BeforeClose {
  private readonly _injector = inject(Injector);

  protected readonly open = signal(false);
  protected readonly text = signal<string | null>('');

  protected readonly confirmDiscard = (): boolean | Promise<boolean> =>
    !this.text() || this.askToDiscard();

  private askToDiscard(): Promise<boolean> {
    return new Promise(resolve => {
      const question = createDialog(this._injector, {
        title: 'Discard changes?',
        content: 'What you entered is not saved.',
        modal: true,
        role: 'alertdialog',
        closeBy: 'none',
        fullscreen: false,
        // The close button counts as "Keep editing".
        beforeClose: () => answer(false),
        footerButtons: [
          { label: 'Discard', kind: 'secondary', value: true },
          { label: 'Keep editing', value: false, autofocus: true },
        ],
      });
      const answer = (discard: boolean) => {
        question.close();
        resolve(discard);
        return true;
      };
      question.buttonClicked.subscribe(value => answer(value === true));
    });
  }
}
