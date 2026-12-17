import { Demo_Planner_Basic } from '../../../demos/planner/basic';

import type { JigDocsPage } from '../../../utils/page/types';

export const PlannerOverviewPage: JigDocsPage = {
  kind: 'single',
  title: `Overview`,
  mdFile: 'complex-controls/overview/index.md',
  components: [Demo_Planner_Basic],
};
