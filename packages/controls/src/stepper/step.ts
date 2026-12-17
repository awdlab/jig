import { booleanAttribute, Component, input, model } from '@angular/core';
import { provideSelf } from '@awdlab/jig/base';

import { StepTemplates } from './step-templates';

import type { IconType } from '@awdlab/jig-custom-types';

/**
 * A single step within a `jig-stepper`. Declares the step's header metadata and
 * projects its content via `<ng-template #content>`.
 * @category control
 */
@Component({
  selector: 'jig-step',
  templateUrl: './step.html',
  providers: [provideSelf(JigStep)],
})
export class JigStep extends StepTemplates {
  protected readonly theme = null;

  /** The step's header label. */
  public readonly label = input<string>('');
  /** Custom marker icon; when unset the 1-based step number is shown. */
  public readonly iconStep = input<IconType>();
  /** Marks the step optional (shown as a hint; skippable in linear mode). @default false */
  public readonly optional = input(false, { transform: booleanAttribute });
  /** Disables navigation to this step. @default false */
  public readonly disabled = input(false, { transform: booleanAttribute });
  /** Renders the step's marker in an error state. @default false */
  public readonly error = input(false, { transform: booleanAttribute });
  /**
   * Whether the step is complete. The app sets this; in linear mode it gates
   * forward navigation past this step. @default false
   */
  public readonly completed = model(false);
}
