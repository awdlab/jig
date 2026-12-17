import { Demo_Planner_Basic } from '../../../demos/planner/basic';

import type { JigDocsPage } from '../../../utils/page/types';

export const PlannerOverviewPage: JigDocsPage = {
  kind: 'single',
  title: `Planner Overview`,
  mdFile: 'complex-controls/planner-overview/index.md',
  components: [Demo_Planner_Basic],
};
