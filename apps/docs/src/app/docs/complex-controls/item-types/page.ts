import { Demo_Planner_Tasks } from '../../../demos/planner/tasks';
import { Demo_Planner_CustomType } from '../../../demos/planner/custom-type';
import { Demo_Planner_Templates } from '../../../demos/planner/templates';

import type { JigDocsPage } from '../../../utils/page/types';

export const PlannerItemTypesPage: JigDocsPage = {
  kind: 'single',
  title: `Item Types`,
  mdFile: 'complex-controls/item-types/index.md',
  components: [Demo_Planner_Tasks, Demo_Planner_CustomType, Demo_Planner_Templates],
};
