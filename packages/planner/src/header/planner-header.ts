import { Component, computed, contentChild, input, TemplateRef } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { templateTypesFn } from '@awdlab/jig/api/ng';
import { JigPt, provideSelf, JigBase } from '@awdlab/jig/base';
import { JigButton } from '@awdlab/jig/button';
import { JigIcon } from '@awdlab/jig/icon';
import { JigSelectButton } from '@awdlab/jig/select-button';
import { plannerHeaderControlTemplate } from '@awdlab/jig-planner-themes/templates/planner-header';

import type { JigPlanner } from '../planner/planner';
import type { PlannerRangeContext, PlannerView } from '../types';
import type { IconType } from '@awdlab/jig-custom-types';

/** The part of a planner the header drives; every `JigPlanner` fits, whatever its item type. */
export type PlannerHeaderTarget = Pick<
  JigPlanner,
  'view' | 'step' | 'goToToday' | 'showView' | 'title' | 'translations' | 'rangeContext'
>;

/** The context of the header's title template. */
export interface PlannerHeaderTitleContext {
  /** The planner's own title of the visible range, e.g. `December 2026`. */
  $implicit: string;
  /** The visible range: view, first day, the day after the last one. */
  range: PlannerRangeContext;
}

/**
 * A toolbar for a planner: Today, previous and next, the visible range and a view switch.
 * Bind it to a planner with a template reference; skip it to build your own toolbar.
 *
 * @example
 * <jig-planner-header [planner]="planner" />
 * <jig-planner #planner [items]="items()" />
 *
 * @category control
 */
@Component({
  selector: 'jig-planner-header',
  templateUrl: './planner-header.html',
  imports: [JigPt, JigButton, JigIcon, JigSelectButton, NgTemplateOutlet],
  providers: [provideSelf(JigPlannerHeader)],
})
export class JigPlannerHeader extends JigBase<'plannerHeader'> {
  /** The planner the header controls. */
  public readonly planner = input.required<PlannerHeaderTarget>();
  /**
   * The views offered in the view switch; a single view hides the switch.
   * @default ['day', 'week', 'month', 'year', 'agenda']
   */
  public readonly views = input<readonly PlannerView[]>(['day', 'week', 'month', 'year', 'agenda']);
  /** The icon of the previous button; defaults to the theme's left chevron. */
  public readonly iconPrevious = input<IconType | undefined>(undefined);
  /** The icon of the next button; defaults to the theme's right chevron. */
  public readonly iconNext = input<IconType | undefined>(undefined);

  private readonly _userTitleTemplate =
    contentChild<TemplateRef<typeof this.templateTypes.title>>('title');
  /**
   * Custom content for the title (it stays inside the header's live heading): for example the month in bold and the year
   * lighter, or a week number. Can also be set with an `<ng-template #title let-title let-range="range">` child.
   * Unset shows the planner's title text.
   */
  public readonly templateTitle = input<TemplateRef<typeof this.templateTypes.title> | null>(null);
  protected readonly titleTemplate = computed(
    () => this._userTitleTemplate() ?? this.templateTitle()
  );
  protected readonly titleContext = computed<PlannerHeaderTitleContext>(() => ({
    $implicit: this.planner().title(),
    range: this.planner().rangeContext(),
  }));

  /**
   * Types for the header templates.
   */
  public readonly templateTypes = templateTypesFn<{
    /**
     * Type of the template variable for the title template.
     */
    title: PlannerHeaderTitleContext;
  }>();

  protected readonly theme = this.injectThemeTemplate(plannerHeaderControlTemplate, 'root');

  protected readonly strings = computed(() => this.planner().translations());
  protected readonly viewOptions = computed(() => {
    const strings = this.strings();
    return this.views().map(view => ({ label: strings.views[view], value: view }));
  });

  protected selectView(view: PlannerView | null): void {
    if (view) this.planner().view.set(view);
  }
}
