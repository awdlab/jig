import { Directive, inject, input, TemplateRef } from '@angular/core';

import type {
  PlannerDecorationContext,
  PlannerItem,
  PlannerItemContext,
  PlannerPlacement,
} from '../types';

/**
 * Registers the template an item type renders with. Place it inside `jig-planner`; leave out the
 * placement to use one template everywhere, or add one per placement. A template registered here
 * replaces the built-in one for that type and placement.
 *
 * @example
 * <ng-template jigPlannerItemType="meeting" jigPlannerItemTypePlacement="timed" let-item>…</ng-template>
 *
 * @category directive
 */
@Directive({
  selector: 'ng-template[jigPlannerItemType]',
})
export class JigPlannerItemType<T extends PlannerItem = PlannerItem> {
  /**
   * The item type the template renders.
   * @alias jigPlannerItemType
   */
  public readonly type = input.required<string>({ alias: 'jigPlannerItemType' });
  /**
   * The placements the template is used for; unset means all of them.
   * @alias jigPlannerItemTypePlacement
   */
  public readonly placement = input<PlannerPlacement | readonly PlannerPlacement[] | undefined>(
    undefined,
    { alias: 'jigPlannerItemTypePlacement' }
  );

  public readonly template = inject<TemplateRef<PlannerItemContext<T>>>(TemplateRef);

  /** Whether the template covers a placement. */
  public covers(placement: PlannerPlacement): boolean {
    const value = this.placement();
    if (value === undefined) return true;
    return typeof value === 'string' ? value === placement : value.includes(placement);
  }

  public static ngTemplateContextGuard<T extends PlannerItem>(
    _directive: JigPlannerItemType<T>,
    _context: unknown
  ): _context is PlannerItemContext<T> {
    return true;
  }
}

/**
 * Registers the template of a decoration kind, such as `working-hours`. Place it inside
 * `jig-planner`; decorations without a template render as a plain band with their label.
 *
 * @category directive
 */
@Directive({
  selector: 'ng-template[jigPlannerDecoration]',
})
export class JigPlannerDecoration {
  /**
   * The decoration kind the template renders.
   * @alias jigPlannerDecoration
   */
  public readonly kind = input.required<string>({ alias: 'jigPlannerDecoration' });

  public readonly template = inject<TemplateRef<PlannerDecorationContext>>(TemplateRef);

  public static ngTemplateContextGuard(
    _directive: JigPlannerDecoration,
    _context: unknown
  ): _context is PlannerDecorationContext {
    return true;
  }
}
