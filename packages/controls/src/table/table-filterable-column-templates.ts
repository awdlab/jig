import { Directive, input, TemplateRef } from '@angular/core';
import { templateTypesFn } from '@awdlab/jig/api/ng';

import type { JigFilterFieldTemplateContext } from '@awdlab/jig/filter-field';

@Directive()
export abstract class TableFilterableColumnTemplates {
  /**
   * Replaces this column's filter popover with your own editor — a slider, a rating,
   * a lookup against your backend. It writes a `JigFilterConfig` back through the
   * context's `setValue`, so the column filters exactly as a built-in one does.
   * @alias jigTableFilterableColumnTemplate
   */
  public readonly template = input<TemplateRef<typeof this.templateTypes.filter> | null>(null, {
    alias: 'jigTableFilterableColumnTemplate',
  });

  /**
   * Types for the filterable column templates.
   */
  public readonly templateTypes = templateTypesFn<{
    /**
     * Type of the template variable for the filter template.
     */
    filter: JigFilterFieldTemplateContext;
  }>();
}
