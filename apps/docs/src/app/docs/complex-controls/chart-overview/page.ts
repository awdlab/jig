import { Demo_Chart_Base } from '../../../demos/chart/base';

import type { JigDocsPage } from '../../../utils/page/types';

export const ChartOverviewPage: JigDocsPage = {
  kind: 'single',
  title: `Chart Overview`,
  mdFile: 'complex-controls/chart-overview/index.md',
  components: [Demo_Chart_Base],
};
