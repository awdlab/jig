import { JigDocsPlannerPlayground } from './playground';
import { Demo_Planner_Agenda } from '../../../demos/planner/agenda';
import { Demo_Planner_Basic } from '../../../demos/planner/basic';
import { Demo_Planner_Calendars } from '../../../demos/planner/calendars';
import { Demo_Planner_Editing } from '../../../demos/planner/editing';
import { Demo_Planner_Readonly } from '../../../demos/planner/readonly';
import { Demo_Planner_Tasks } from '../../../demos/planner/tasks';
import { Demo_Planner_Templates } from '../../../demos/planner/templates';
import { Demo_Planner_Views } from '../../../demos/planner/views';

import { plannerEn } from '@awdlab/jig/planner';

import { i18nNamespaceKeys } from '../../../utils/i18n-doc/i18n-doc-config';

import type { JigDocsPage } from '../../../utils/page/types';

export const PlannerPage: JigDocsPage = {
  title: `Planner`,
  kind: 'tabs',
  tabs: [
    {
      kind: 'single',
      default: true,
      title: 'Examples',
      mdFile: 'complex-controls/planner/index.md',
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
    { kind: 'single', title: 'API', mdFile: 'complex-controls/planner/api.md' },
    { kind: 'single', title: 'A11y', mdFile: 'complex-controls/planner/a11y.md' },
    i18nNamespaceKeys('planner', plannerEn, {
      allDay: 'Label of the all-day row and of all-day items.',
      more: 'Button for the items a busy month day hides; interpolates {{ count }}.',
      today: 'Header button that shows today.',
      previous: 'Accessible name of the header button that steps back.',
      next: 'Accessible name of the header button that steps forward.',
      views: {
        day: 'View switch label of the day view.',
        week: 'View switch label of the week view.',
        month: 'View switch label of the month view.',
        year: 'View switch label of the year view.',
        agenda: 'View switch label of the agenda view.',
      },
      noItems: 'Shown by the agenda view when no items fall in its range.',
      viewSwitch: 'Accessible name of the header view switch.',
      untitled: 'Shown for items without a title.',
      newItem: 'Accessible name of a selected slot range; interpolates {{ range }}.',
      moved: 'Announced after a keyboard move; interpolates {{ title }} and {{ range }}.',
      resized: 'Announced after a keyboard resize; interpolates {{ title }} and {{ range }}.',
      preview:
        'Announced while a keyboard edit is previewed; interpolates {{ title }} and {{ range }}.',
      editCancelled: 'Announced when a previewed keyboard edit is dropped with Escape.',
      notAllowed: 'Announced when a guard rejects a keyboard edit; interpolates {{ title }}.',
      region: 'Accessible name of the view; interpolates {{ range }}.',
      done: 'Appended to the accessible name of a completed task.',
      itemCount: {
        one: 'Year view day name suffix for one item; interpolates {{ count }}.',
        other: 'Year view day name suffix for several items; interpolates {{ count }}.',
      },
      weekNumber: 'Accessible name of a month row week number; interpolates {{ week }}.',
    }),
  ],
};
