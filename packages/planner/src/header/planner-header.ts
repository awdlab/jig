import { Component, computed, input } from '@angular/core';
import { JigPt, provideSelf, JigBase } from '@awdlab/jig/base';
import { JigButton } from '@awdlab/jig/button';
import { JigIcon } from '@awdlab/jig/icon';
import { JigSelectButton } from '@awdlab/jig/select-button';
import { plannerHeaderControlTemplate } from '@awdlab/jig-planner-themes/templates/planner-header';

import type { JigPlanner } from '../planner/planner';
import type { PlannerView } from '../types';
import type { IconType } from '@awdlab/jig-custom-types';

/** The part of a planner the header drives; every `JigPlanner` fits, whatever its item type. */
export type PlannerHeaderTarget = Pick<
  JigPlanner,
  'view' | 'step' | 'goToToday' | 'showView' | 'title' | 'translations'
>;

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
  imports: [JigPt, JigButton, JigIcon, JigSelectButton],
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
