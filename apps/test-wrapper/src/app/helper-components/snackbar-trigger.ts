import { Component, input } from '@angular/core';
import { injectSnackbarCreator, type JigSnackbarOptions } from '@awdlab/jig/snackbar';

/** Test-only trigger for the snackbar service, whose host only exists for created snackbars. */
@Component({
  selector: 'snackbar-trigger',
  template: `<button type="button" data-testid="show-snackbar" (click)="show()">
    Show Snackbar
  </button>`,
})
export class SnackbarTrigger {
  /** Options forwarded to `show()`; drive these from the test's `inputs()`. */
  public readonly options = input<JigSnackbarOptions>({ header: 'Plain', autoHide: false });

  private readonly _creator = injectSnackbarCreator();

  protected show(): void {
    this._creator.show(this.options());
  }
}
