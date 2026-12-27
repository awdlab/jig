import { Directive, input, TemplateRef } from '@angular/core';
import { templateTypesFn } from '@awdlab/jig/api/ng';
import { NotificationControlBase } from '@awdlab/jig/base';

import type { ContentTemplateType, HeaderTemplateType } from './types';

/**
 * Template inputs for {@link JigToast}, extracted into a dedicated base class so the
 * component itself stays focused on behavior.
 */
@Directive()
export abstract class ToastTemplates extends NotificationControlBase<'toast'> {
  /** Custom template for the toast body, rendered in place of the plain `content` string. */
  public readonly templateContent = input<TemplateRef<typeof this.templateTypes.content> | null>();
  /** Custom template for the toast header, rendered in place of the plain `header` string. */
  public readonly templateHeader = input<TemplateRef<typeof this.templateTypes.header> | null>();

  /**
   * Types for the toast templates.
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
