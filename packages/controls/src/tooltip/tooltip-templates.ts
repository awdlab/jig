import { Directive, input, TemplateRef } from '@angular/core';
import { JigBase } from '@awdlab/jig/base';

@Directive()
export abstract class TooltipTemplates extends JigBase<'tooltip'> {
  /**
   * The content of the tooltip, can be a string or a TemplateRef.
   * If the value is falsy, the tooltip will not be shown.
   * @alias jigTooltip
   */
  public readonly content = input<TemplateRef<unknown> | string | null | undefined>(null, {
    alias: 'jigTooltip',
  });
}
