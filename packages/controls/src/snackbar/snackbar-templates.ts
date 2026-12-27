import { Directive, input, TemplateRef } from '@angular/core';
import { templateTypesFn } from '@awdlab/jig/api/ng';
import { NotificationControlBase } from '@awdlab/jig/base';

import type { ContentTemplateType, HeaderTemplateType } from './types';

/**
 * Template inputs for {@link JigSnackbar}, extracted into a dedicated base class so the
 * component itself stays focused on behavior.
 */
@Directive()
export abstract class SnackbarTemplates extends NotificationControlBase<'snackbar'> {
  /** Custom template for the snackbar body, rendered in place of the plain `content` string. */
  public readonly templateContent = input<TemplateRef<typeof this.templateTypes.content> | null>();
  /** Custom template for the snackbar header, rendered in place of the plain `header` string. */
  public readonly templateHeader = input<TemplateRef<typeof this.templateTypes.header> | null>();

  /**
   * Types for the snackbar templates.
   */
  public readonly templateTypes = templateTypesFn<{
    /**
     * Type of the template variable for the content template.
     */
    content: ContentTemplateType;
    /**
     * Type of the template variable for the header template.
     */
    header: HeaderTemplateType;
  }>();
}
