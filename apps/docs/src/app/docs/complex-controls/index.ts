import { ChartPage } from './chart/page';
import { ChartOverviewPage } from './chart-overview/page';
import { ChartThemingPage } from './chart-theming/page';
import { ChartTypesPage } from './chart-types/page';
import { EditorOverviewPage } from './editor-overview/page';
import { EditorThemingPage } from './editor-theming/page';
import { EditorToolbarPage } from './editor-toolbar/page';
import { PlannerEditingPage } from './planner-editing/page';
import { EditorPage } from './editor/page';
import { PlannerFeaturesPage } from './planner-features/page';
import { PlannerI18nPage } from './planner-i18n/page';
import { ComplexControlsIntroductionPage } from './introduction/page';
import { PlannerItemTypesPage } from './planner-item-types/page';
import { PlannerOverviewPage } from './planner-overview/page';
import { PlannerPage } from './planner/page';
import { PlannerHeaderPage } from './planner-header/page';
import { PlannerThemingPage } from './planner-theming/page';

import type { JigDocsGroup } from '../../utils/page/types';

/** The Complex Controls tab: an introduction, then one group per control package. */
export const COMPLEX_CONTROL_GROUPS: JigDocsGroup[] = [
  {
    title: 'Getting Started',
    pages: [ComplexControlsIntroductionPage],
  },
  {
    title: 'Planner',
    beta: true,
    pages: [
      PlannerOverviewPage,
      PlannerPage,
      PlannerHeaderPage,
      PlannerItemTypesPage,
      PlannerEditingPage,
      PlannerFeaturesPage,
      PlannerThemingPage,
      PlannerI18nPage,
    ],
  },
  {
    title: 'Editor',
    beta: true,
    pages: [EditorOverviewPage, EditorPage, EditorToolbarPage, EditorThemingPage],
  },
  {
    title: 'Chart',
    beta: true,
    pages: [ChartOverviewPage, ChartPage, ChartTypesPage, ChartThemingPage],
  },
];
