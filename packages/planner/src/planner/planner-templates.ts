import {
  computed,
  contentChild,
  contentChildren,
  Directive,
  input,
  TemplateRef,
  viewChildren,
} from '@angular/core';
import { templateTypesFn } from '@awdlab/jig/api/ng';
import { JigBase } from '@awdlab/jig/base';

import { JigPlannerDecoration, JigPlannerItemType } from './item-type-template';

import type {
  PlannerDecorationContext,
  PlannerItem,
  PlannerItemContext,
  PlannerPlacement,
} from '../types';
import type {} from '@awdlab/jig-planner-themes/templates';

/** The context of a day header template. */
export interface PlannerDayHeaderContext {
  /** The day. */
  $implicit: Temporal.PlainDate;
  /** Whether the day is today; `false` until the planner has rendered in the browser. */
  today: boolean;
  /** The localized weekday, e.g. `Mon`. */
  weekday: string;
}

@Directive()
export abstract class PlannerTemplates<T extends PlannerItem> extends JigBase<'planner'> {
  private readonly _userDayHeaderTemplate =
    contentChild<TemplateRef<typeof this.templateTypes.dayHeader>>('dayHeader');
  /**
   * A custom day header for the day and week views.
   * Can also be set with an `<ng-template #dayHeader let-day let-today="today">` child.
   */
  public readonly templateDayHeader = input<TemplateRef<
    typeof this.templateTypes.dayHeader
  > | null>(null);
  protected readonly dayHeaderTemplate = computed(
    () => this._userDayHeaderTemplate() ?? this.templateDayHeader()
  );

  private readonly _userItemTemplates = contentChildren(JigPlannerItemType, { descendants: true });
  private readonly _builtInItemTemplates = viewChildren(JigPlannerItemType);
  private readonly _decorationTemplates = contentChildren(JigPlannerDecoration, {
    descendants: true,
  });

  /** The template for an item type and placement: the app's, then the built-in, then the event template. */
  protected readonly itemTemplateFor = computed(() => {
    const user = this._userItemTemplates();
    const builtIn = this._builtInItemTemplates();
    const cache = new Map<string, TemplateRef<PlannerItemContext<T>> | null>();
    return (
      type: string,
      placement: PlannerPlacement
    ): TemplateRef<PlannerItemContext<T>> | null => {
      const key = `${type}|${placement}`;
      if (!cache.has(key)) {
        const match =
          findLast(user, t => t.type() === type && t.covers(placement)) ??
          builtIn.find(t => t.type() === type && t.covers(placement)) ??
          builtIn.find(t => t.type() === 'event' && t.covers(placement));
        cache.set(key, (match?.template as TemplateRef<PlannerItemContext<T>> | undefined) ?? null);
      }
      return cache.get(key) ?? null;
    };
  });

  /** The template for a decoration kind, or `null` for the plain band. */
  protected readonly decorationTemplateFor = computed(() => {
    const templates = this._decorationTemplates();
    return (kind: string): TemplateRef<PlannerDecorationContext> | null =>
      findLast(templates, t => t.kind() === kind)?.template ?? null;
  });

  /**
   * Types for the planner templates.
   */
  public readonly templateTypes = templateTypesFn<{
    /**
     * Type of the template variable for the day header template.
     */
    dayHeader: PlannerDayHeaderContext;
  }>();
}

function findLast<T>(list: readonly T[], predicate: (value: T) => boolean): T | undefined {
  for (let index = list.length - 1; index >= 0; index--) {
    const value = list[index];
    if (value !== undefined && predicate(value)) return value;
  }
  return undefined;
}
