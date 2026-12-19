import { JigDocsTimeInputPlayground } from './playground';
import { Demo_TimeInput_Base } from '../../../demos/time-input/base';
import { Demo_TimeInput_Bounds } from '../../../demos/time-input/bounds';
import { Demo_TimeInput_Formats } from '../../../demos/time-input/formats';
import { Demo_TimeInput_Native } from '../../../demos/time-input/native';
import { Demo_TimeInput_States } from '../../../demos/time-input/states';
import { Demo_TimeInput_Validation } from '../../../demos/time-input/validation';
import { i18nText } from '../../../utils/i18n-doc';

import type { JigDocsPage } from '../../../utils/page/types';

export const TimeInputPage: JigDocsPage = {
  title: `Time Input`,
  kind: 'tabs',
  tabs: [
    {
      kind: 'single',
      default: true,
      title: 'Examples',
      mdFile: 'components/time-input/index.md',
      components: [
        Demo_TimeInput_Base,
        Demo_TimeInput_Formats,
        Demo_TimeInput_Native,
        Demo_TimeInput_Bounds,
        Demo_TimeInput_Validation,
        Demo_TimeInput_States,
      ],
    },
    {
      kind: 'component',
      title: 'Playground',
      component: JigDocsTimeInputPlayground,
    },
    { kind: 'single', title: 'API', mdFile: 'components/time-input/api.md' },
    { kind: 'single', title: 'A11y', mdFile: 'components/time-input/a11y.md' },
    i18nText(
      'Time Input has no translatable strings of its own. The masked field uses the Mask Input section names, and the native picker follows the device language.'
    ),
  ],
};
