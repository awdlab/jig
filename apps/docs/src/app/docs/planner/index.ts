import { PlannerEditingPage } from './editing/page';
import { PlannerFeaturesPage } from './features/page';
import { PlannerI18nPage } from './i18n/page';
import { PlannerItemTypesPage } from './item-types/page';
import { PlannerOverviewPage } from './overview/page';
import { PlannerPage } from './planner/page';
import { PlannerHeaderPage } from './planner-header/page';
import { PlannerThemingPage } from './theming/page';

import type { JigDocsGroup } from '../../utils/page/types';

/** The Planner tab: the `@awdlab/jig-planner` package, documented apart from the controls. */
export const PLANNER_GROUPS: JigDocsGroup[] = [
  {
    title: 'Getting Started',
    pages: [PlannerOverviewPage],
  },
  {
    title: 'Components',
    pages: [PlannerPage, PlannerHeaderPage],
  },
  {
    title: 'Guides',
    pages: [
      PlannerItemTypesPage,
      PlannerEditingPage,
      PlannerFeaturesPage,
      PlannerThemingPage,
      PlannerI18nPage,
    ],
  },
];
