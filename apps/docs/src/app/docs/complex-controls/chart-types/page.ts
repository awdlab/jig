import { Demo_Chart_Events } from '../../../demos/chart/events';
import { Demo_Chart_Options } from '../../../demos/chart/options';
import { Demo_Chart_Types } from '../../../demos/chart/types';

import type { JigDocsPage } from '../../../utils/page/types';

export const ChartTypesPage: JigDocsPage = {
  kind: 'single',
  title: `Chart Types`,
  mdFile: 'complex-controls/chart-types/index.md',
  components: [Demo_Chart_Types, Demo_Chart_Options, Demo_Chart_Events],
};
