import { Demo_Planner_Editing } from '../../../demos/planner/editing';
import { Demo_Planner_Readonly } from '../../../demos/planner/readonly';

import type { JigDocsPage } from '../../../utils/page/types';

export const PlannerEditingPage: JigDocsPage = {
  kind: 'single',
  title: `Editing`,
  mdFile: 'complex-controls/editing/index.md',
  components: [Demo_Planner_Editing, Demo_Planner_Readonly],
};
