import { Component } from '@angular/core';
import { injectSnackbarCreator } from '@awdlab/jig/snackbar';

/** Test-only trigger for the snackbar service, whose host only exists for created snackbars. */
@Component({
  selector: 'snackbar-trigger',
  template: `<button type="button" data-testid="show-snackbar" (click)="show()">
    Show Snackbar
  </button>`,
})
export class SnackbarTrigger {
  private readonly _creator = injectSnackbarCreator();

  protected show(): void {
    this._creator.show({ header: 'Plain', autoHide: false });
  }
}
