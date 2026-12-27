import { computed, contentChild, Directive, input, TemplateRef, viewChild } from '@angular/core';
import { templateTypesFn } from '@awdlab/jig/api/ng';
import { JigBase } from '@awdlab/jig/base';

import type { MenuItemDefault } from './types';

@Directive()
export abstract class MenuTemplates extends JigBase<'menu'> {
  // Item template
  private readonly _defaultItemTemplate =
    viewChild.required<TemplateRef<typeof this.templateTypes.item>>('defaultItemTemplate');
  private readonly _userItemTemplate =
    contentChild<TemplateRef<typeof this.templateTypes.item>>('item');
  /**
   * Set a custom template for an item of the menu.
   * Can also be set using an `<ng-template>` element with `#item` template reference variable.
   */
  public readonly templateItem = input<TemplateRef<typeof this.templateTypes.item> | null>(null);
  protected readonly itemTemplate = computed(
    () => this._userItemTemplate() ?? this.templateItem() ?? this._defaultItemTemplate()
  );

  /**
   * Types for the menu templates.
   */
  public readonly templateTypes = templateTypesFn<{
    item: {
      $implicit: MenuItemDefault;
    };
  }>();

  protected readonly internalTemplateTypes = templateTypesFn<{
    regularItem: {
      $implicit: MenuItemDefault;
      index: number;
    };
  }>();
}
