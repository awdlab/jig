import { JigDocsSwipeViewPlayground } from './playground';
import { Demo_SwipeView_Base } from '../../../demos/swipe-view/base';
import { Demo_SwipeView_Loop } from '../../../demos/swipe-view/loop';
import { Demo_SwipeView_State } from '../../../demos/swipe-view/state';

import type { JigDocsPage } from '../../../utils/page/types';

export const SwipeViewPage: JigDocsPage = {
  title: `Swipe View`,
  kind: 'tabs',
  beta: true,
  tabs: [
    {
      kind: 'single',
      default: true,
      title: 'Examples',
      mdFile: 'components/swipe-view/index.md',
      components: [Demo_SwipeView_Base, Demo_SwipeView_Loop, Demo_SwipeView_State],
    },
    {
      kind: 'component',
      title: 'Playground',
      component: JigDocsSwipeViewPlayground,
    },
    { kind: 'single', title: 'API', mdFile: 'components/swipe-view/api.md' },
    { kind: 'single', title: 'A11y', mdFile: 'components/swipe-view/a11y.md' },
  ],
};
