import { JigDocsPlannerPlayground } from './playground';
import { Demo_Planner_Agenda } from '../../../demos/planner/agenda';
import { Demo_Planner_Basic } from '../../../demos/planner/basic';
import { Demo_Planner_Calendars } from '../../../demos/planner/calendars';
import { Demo_Planner_CustomType } from '../../../demos/planner/custom-type';
import { Demo_Planner_Editing } from '../../../demos/planner/editing';
import { Demo_Planner_Features } from '../../../demos/planner/features';
import { Demo_Planner_I18n } from '../../../demos/planner/i18n';
import { Demo_Planner_Readonly } from '../../../demos/planner/readonly';
import { Demo_Planner_Recurrence } from '../../../demos/planner/recurrence';
import { Demo_Planner_Swipe } from '../../../demos/planner/swipe';
import { Demo_Planner_Tasks } from '../../../demos/planner/tasks';
import { Demo_Planner_Templates } from '../../../demos/planner/templates';
import { Demo_Planner_Views } from '../../../demos/planner/views';

import { i18nKeys } from '../../../utils/i18n-doc/i18n-doc-config';

import type { JigDocsPage } from '../../../utils/page/types';

export const PlannerPage: JigDocsPage = {
  title: `Planner`,
  beta: true,
  addon: {},
  kind: 'tabs',
  tabs: [
    {
      kind: 'single',
      default: true,
      title: 'Examples',
      mdFile: 'components/planner/index.md',
      components: [
        Demo_Planner_Basic,
        Demo_Planner_Views,
        Demo_Planner_Swipe,
        Demo_Planner_Agenda,
        Demo_Planner_Calendars,
        Demo_Planner_Tasks,
        Demo_Planner_CustomType,
        Demo_Planner_Templates,
        Demo_Planner_Editing,
        Demo_Planner_Readonly,
        Demo_Planner_Features,
        Demo_Planner_Recurrence,
        Demo_Planner_I18n,
      ],
    },
    { kind: 'single', title: 'Theming', mdFile: 'components/planner/theming.md' },
    {
      kind: 'component',
      title: 'Playground',
      component: JigDocsPlannerPlayground,
    },
    { kind: 'single', title: 'API', mdFile: 'components/planner/api.md' },
    { kind: 'single', title: 'A11y', mdFile: 'components/planner/a11y.md' },
    i18nKeys('planner', {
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
      moved: 'Announced once a keyboard move is applied; interpolates {{ title }} and {{ range }}.',
      resized:
        'Announced once a keyboard resize is applied; interpolates {{ title }} and {{ range }}.',
      preview:
        'Announced while a keyboard edit is previewed; interpolates {{ title }} and {{ range }}.',
      editCancelled: 'Announced when a keyboard edit is dropped with Escape or not applied.',
      notAllowed: 'Announced when a guard rejects a keyboard edit; interpolates {{ title }}.',
      selected: 'Announced while a range is selected from the keyboard; interpolates {{ range }}.',
      selectionNotAllowed: 'Announced when a guard rejects that range; interpolates {{ range }}.',
      selectionCleared: 'Announced when that selection is dropped.',
      instructions: {
        move: 'Describes to screen readers how to move an item.',
        resize: 'Describes to screen readers how to change the end of an item.',
        toggle: 'Describes to screen readers how to tick an item off.',
      },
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
