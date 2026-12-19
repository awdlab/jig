import { JigDocsMaskInputPlayground } from './playground';
import { Demo_MaskInput_Base } from '../../../demos/mask-input/base';
import { Demo_MaskInput_Date } from '../../../demos/mask-input/date';
import { Demo_MaskInput_States } from '../../../demos/mask-input/states';
import { Demo_MaskInput_Time12 } from '../../../demos/mask-input/time12';
import { Demo_MaskInput_Validation } from '../../../demos/mask-input/validation';
import { i18nKeys } from '../../../utils/i18n-doc';

import type { JigDocsPage } from '../../../utils/page/types';

export const MaskInputPage: JigDocsPage = {
  title: `Mask Input`,
  kind: 'tabs',
  tabs: [
    {
      kind: 'single',
      default: true,

      title: 'Examples',
      mdFile: 'components/mask-input/index.md',
      components: [
        Demo_MaskInput_Base,
        Demo_MaskInput_States,
        Demo_MaskInput_Validation,
        Demo_MaskInput_Time12,
        Demo_MaskInput_Date,
      ],
    },
    {
      kind: 'component',
      title: 'Playground',
      component: JigDocsMaskInputPlayground,
    },
    { kind: 'single', title: 'API', mdFile: 'components/mask-input/api.md' },
    { kind: 'single', title: 'A11y', mdFile: 'components/mask-input/a11y.md' },
    i18nKeys('maskInput', {
      roleDescription: 'Screen-reader role description announced for the composite masked input.',
      segmentRange:
        'Accessible description of an editable segment; the name, min, and max placeholders are filled with the segment name and its allowed range.',
      optionSeparator:
        'Separator inserted between allowed options when listing them; the surrounding spaces are significant.',
      segment: {
        day: 'Accessible name of the day segment in date masks.',
        month: 'Accessible name of the month segment in date masks.',
        year: 'Accessible name of the year segment in date masks.',
        hour24: 'Accessible name of the hour segment in 24-hour time masks.',
        hour12: 'Accessible name of the hour segment in 12-hour time masks.',
        minute: 'Accessible name of the minute segment in time masks.',
        second: 'Accessible name of the second segment in time masks.',
        period: 'Accessible name of the AM/PM segment in 12-hour time masks.',
        fractionalSecond: 'Accessible name of the millisecond segment in time masks.',
      },
    }),
  ],
};
