import { JigDocsChartPlayground } from './playground';
import { Demo_Chart_Base } from '../../../demos/chart/base';
import { Demo_Chart_Colors } from '../../../demos/chart/colors';
import { Demo_Chart_Events } from '../../../demos/chart/events';
import { Demo_Chart_Options } from '../../../demos/chart/options';
import { Demo_Chart_Pie } from '../../../demos/chart/pie';
import { Demo_Chart_Types } from '../../../demos/chart/types';
import { i18nText } from '../../../utils/i18n-doc';

import type { JigDocsPage } from '../../../utils/page/types';

export const ChartPage: JigDocsPage = {
  title: `Chart`,
  beta: true,
  addon: { peer: 'Chart.js' },
  kind: 'tabs',
  tabs: [
    {
      kind: 'single',
      default: true,
      title: 'Examples',
      mdFile: 'components/chart/index.md',
      components: [
        Demo_Chart_Base,
        Demo_Chart_Types,
        Demo_Chart_Pie,
        Demo_Chart_Options,
        Demo_Chart_Events,
      ],
    },
    { kind: 'single', title: 'Setup', mdFile: 'components/chart/setup.md' },
    {
      kind: 'single',
      title: 'Theming',
      mdFile: 'components/chart/theming.md',
      components: [Demo_Chart_Colors],
    },
    {
      kind: 'component',
      title: 'Playground',
      component: JigDocsChartPlayground,
    },
    { kind: 'single', title: 'API', mdFile: 'components/chart/api.md' },
    { kind: 'single', title: 'A11y', mdFile: 'components/chart/a11y.md' },
    i18nText(
      'Chart has no built-in strings of its own. Its text is yours: the `label`, `data.labels` and dataset labels. Chart.js formats tick values in the browser locale; set `options.locale` to change it.'
    ),
  ],
};
