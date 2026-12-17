import { contentChild, Directive, TemplateRef } from '@angular/core';
import { JigBase } from '@awdlab/jig/base';

@Directive()
export abstract class StepTemplates extends JigBase<'stepper'> {
  /** The step's content, set with an `<ng-template #content>` child; rendered while the step is active. */
  public readonly content = contentChild<TemplateRef<unknown>>('content');
}
