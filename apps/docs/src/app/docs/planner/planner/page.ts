import { JigDocsPlannerPlayground } from './playground';
import { Demo_Planner_Agenda } from '../../../demos/planner/agenda';
import { Demo_Planner_Basic } from '../../../demos/planner/basic';
import { Demo_Planner_Calendars } from '../../../demos/planner/calendars';
import { Demo_Planner_Editing } from '../../../demos/planner/editing';
import { Demo_Planner_Readonly } from '../../../demos/planner/readonly';
import { Demo_Planner_Tasks } from '../../../demos/planner/tasks';
import { Demo_Planner_Templates } from '../../../demos/planner/templates';
import { Demo_Planner_Views } from '../../../demos/planner/views';

import type { JigDocsPage } from '../../../utils/page/types';

export const PlannerPage: JigDocsPage = {
  title: `Planner`,
  kind: 'tabs',
  tabs: [
    {
      kind: 'single',
      default: true,
      title: 'Examples',
      mdFile: 'planner/planner/index.md',
      components: [
        Demo_Planner_Basic,
        Demo_Planner_Views,
        Demo_Planner_Agenda,
        Demo_Planner_Calendars,
        Demo_Planner_Tasks,
        Demo_Planner_Editing,
        Demo_Planner_Templates,
        Demo_Planner_Readonly,
      ],
    },
    {
      kind: 'component',
      title: 'Playground',
      component: JigDocsPlannerPlayground,
    },
    { kind: 'single', title: 'API', mdFile: 'planner/planner/api.md' },
    { kind: 'single', title: 'A11y', mdFile: 'planner/planner/a11y.md' },
  ],
};
