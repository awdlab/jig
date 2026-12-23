import { computed, contentChild, Directive, input, TemplateRef } from '@angular/core';
import { templateTypesFn } from '@awdlab/jig/api/ng';
import { JigBase } from '@awdlab/jig/base';

import type { SwipeViewContentType } from './types';

@Directive()
export abstract class SwipeViewTemplates extends JigBase<'swipeView'> {
  private readonly _userContentTemplate =
    contentChild<TemplateRef<SwipeViewContentType>>('content');
  /**
   * The template of a page, rendered for the shown page and its neighbours.
   * Can also be set using an `<ng-template>` element with `#content` template reference variable.
   */
  public readonly content = input<TemplateRef<SwipeViewContentType> | null>(null);
  protected readonly contentTemplate = computed(
    () => this._userContentTemplate() ?? this.content()
  );

  /**
   * Types for the swipe view templates.
   */
  public readonly templateTypes = templateTypesFn<{
    /**
     * Type of the template variables for the page template.
     */
    content: SwipeViewContentType;
  }>();
}
