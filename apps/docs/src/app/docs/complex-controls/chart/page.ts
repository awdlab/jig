import { JigDocsChartPlayground } from './playground';
import { Demo_Chart_Base } from '../../../demos/chart/base';
import { Demo_Chart_Events } from '../../../demos/chart/events';
import { Demo_Chart_Options } from '../../../demos/chart/options';
import { Demo_Chart_Pie } from '../../../demos/chart/pie';

import type { JigDocsPage } from '../../../utils/page/types';

export const ChartPage: JigDocsPage = {
  title: `Chart`,
  kind: 'tabs',
  tabs: [
    {
      kind: 'single',
      default: true,
      title: 'Examples',
      mdFile: 'complex-controls/chart/index.md',
      components: [Demo_Chart_Base, Demo_Chart_Pie, Demo_Chart_Options, Demo_Chart_Events],
    },
    {
      kind: 'component',
      title: 'Playground',
      component: JigDocsChartPlayground,
    },
    { kind: 'single', title: 'API', mdFile: 'complex-controls/chart/api.md' },
    { kind: 'single', title: 'A11y', mdFile: 'complex-controls/chart/a11y.md' },
  ],
};
