import { JigDocsPaginatorPlayground } from './playground';
import { Demo_Paginator_Base } from '../../../demos/paginator/base';
import { Demo_Paginator_Overflow } from '../../../demos/paginator/overflow';
import { Demo_Paginator_Pagesize } from '../../../demos/paginator/pagesize';
import { i18nKeys } from '../../../utils/i18n-doc';

import type { JigDocsPage } from '../../../utils/page/types';

export const PaginatorPage: JigDocsPage = {
  title: `Paginator`,
  kind: 'tabs',
  tabs: [
    {
      kind: 'single',
      default: true,

      title: 'Examples',
      mdFile: 'components/paginator/index.md',
      components: [Demo_Paginator_Base, Demo_Paginator_Overflow, Demo_Paginator_Pagesize],
    },
    {
      kind: 'component',
      title: 'Playground',
      component: JigDocsPaginatorPlayground,
    },
    { kind: 'single', title: 'API', mdFile: 'components/paginator/api.md' },
    { kind: 'single', title: 'A11y', mdFile: 'components/paginator/a11y.md' },
    i18nKeys('paginator', {
      previousPage: 'Accessible label for the control that navigates to the previous page.',
      nextPage: 'Accessible label for the control that navigates to the next page.',
      pageSize: 'Accessible label for the page size select.',
    }),
  ],
};
