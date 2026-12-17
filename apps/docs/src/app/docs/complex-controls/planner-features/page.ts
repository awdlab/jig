import { Demo_Planner_Features } from '../../../demos/planner/features';
import { Demo_Planner_Recurrence } from '../../../demos/planner/recurrence';

import type { JigDocsPage } from '../../../utils/page/types';

export const PlannerFeaturesPage: JigDocsPage = {
  kind: 'single',
  title: `Planner Features`,
  mdFile: 'complex-controls/planner-features/index.md',
  components: [Demo_Planner_Features, Demo_Planner_Recurrence],
};
