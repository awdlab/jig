import { Demo_Planner_Basic } from '../../../demos/planner/basic';
import { Demo_Planner_Views } from '../../../demos/planner/views';

import type { JigDocsPage } from '../../../utils/page/types';

export const PlannerHeaderPage: JigDocsPage = {
  title: `Planner Header`,
  kind: 'tabs',
  tabs: [
    {
      kind: 'single',
      default: true,
      title: 'Examples',
      mdFile: 'complex-controls/planner-header/index.md',
      components: [Demo_Planner_Basic, Demo_Planner_Views],
    },
    { kind: 'single', title: 'API', mdFile: 'complex-controls/planner-header/api.md' },
  ],
};
