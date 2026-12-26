import { JigDocsRecurrenceInputPlayground } from './playground';
import { Demo_RecurrenceInput_Base } from '../../../demos/recurrence-input/base';
import { Demo_RecurrenceInput_EventForm } from '../../../demos/recurrence-input/event-form';
import { Demo_RecurrenceInput_Inline } from '../../../demos/recurrence-input/inline';
import { Demo_RecurrenceInput_Patterns } from '../../../demos/recurrence-input/patterns';
import { Demo_RecurrenceInput_Restricted } from '../../../demos/recurrence-input/restricted';
import { Demo_RecurrenceInput_Rrule } from '../../../demos/recurrence-input/rrule';
import { i18nKeys } from '../../../utils/i18n-doc';

import type { JigDocsPage } from '../../../utils/page/types';

export const RecurrenceInputPage: JigDocsPage = {
  title: `Recurrence Input`,
  kind: 'tabs',
  tabs: [
    {
      kind: 'single',
      default: true,

      title: 'Examples',
      mdFile: 'components/recurrence-input/index.md',
      components: [
        Demo_RecurrenceInput_Base,
        Demo_RecurrenceInput_Inline,
        Demo_RecurrenceInput_Patterns,
        Demo_RecurrenceInput_Restricted,
        Demo_RecurrenceInput_EventForm,
        Demo_RecurrenceInput_Rrule,
      ],
    },
    {
      kind: 'component',
      title: 'Playground',
      component: JigDocsRecurrenceInputPlayground,
    },
    { kind: 'single', title: 'API', mdFile: 'components/recurrence-input/api.md' },
    { kind: 'single', title: 'A11y', mdFile: 'components/recurrence-input/a11y.md' },
    i18nKeys(
      'recurrenceInput',
      {
        doesNotRepeat: 'Summary and select option for a value that does not repeat.',
        every: {
          hourly: 'Summary for a rule repeating every hour.',
          daily: 'Summary for a rule repeating every day.',
          weekly: 'Summary for a rule repeating every week.',
          monthly: 'Summary for a rule repeating every month.',
          yearly: 'Summary for a rule repeating every year.',
        },
        everyN: {
          hourly: 'Summary for a rule repeating every n hours.',
          daily: 'Summary for a rule repeating every n days.',
          weekly: 'Summary for a rule repeating every n weeks.',
          monthly: 'Summary for a rule repeating every n months.',
          yearly: 'Summary for a rule repeating every n years.',
        },
        unit: {
          one: {
            hourly: 'Unit next to the interval and in the unit select when the interval is 1.',
            daily: 'Unit next to the interval and in the unit select when the interval is 1.',
            weekly: 'Unit next to the interval and in the unit select when the interval is 1.',
            monthly: 'Unit next to the interval and in the unit select when the interval is 1.',
            yearly: 'Unit next to the interval and in the unit select when the interval is 1.',
          },
          other: {
            hourly: 'Unit next to the interval and in the unit select for any other interval.',
            daily: 'Unit next to the interval and in the unit select for any other interval.',
            weekly: 'Unit next to the interval and in the unit select for any other interval.',
            monthly: 'Unit next to the interval and in the unit select for any other interval.',
            yearly: 'Unit next to the interval and in the unit select for any other interval.',
          },
        },
        onDays: 'Summary part listing the weekdays of a weekly rule.',
        onMonthDay: 'Summary part for a monthly rule on a day of the month.',
        onNthWeekday: 'Summary part for a monthly rule on the nth weekday.',
        onLastDay: 'Summary part for a monthly rule on the last day of the month.',
        onYearNthWeekday: 'Summary part for a yearly rule on the nth weekday of a month.',
        onYearLastDay: 'Summary part for a yearly rule on the last day of a month.',
        onYearDate: 'Summary part for a yearly rule on a date, such as "May 14".',
        dayKind: {
          weekday: 'Name for Monday to Friday in the nth-day summary and select.',
          weekendDay: 'Name for Saturday and Sunday in the nth-day summary and select.',
        },
        day: 'Word of the monthly day-of-month pattern choice, such as "on day" or "am".',
        lastDay: 'Day-of-month select option for the last day of the month.',
        the: 'Word of the nth-day pattern choice, such as "on the" or "am".',
        of: 'Word joining the day select and the month select in the yearly pattern row, such as "of" or "im".',
        dayOfMonth: 'Accessible label of the day-of-month select.',
        ordinal: 'Accessible label of the ordinal select.',
        dayKindLabel: 'Accessible label of the weekday-kind select.',
        patternLabel: 'Accessible label of the pattern radio group.',
        month: 'Accessible label of the month select.',
        nth: {
          first: 'Ordinal used in the nth-weekday summary and select.',
          second: 'Ordinal used in the nth-weekday summary and select.',
          third: 'Ordinal used in the nth-weekday summary and select.',
          fourth: 'Ordinal used in the nth-weekday summary and select.',
          last: 'Ordinal used in the nth-weekday summary and select.',
        },
        until: 'Summary part for a rule that ends on a date.',
        count: {
          one: 'Summary part for a rule that ends after one occurrence; interpolates {{ count }}.',
          other:
            'Summary part for a rule that ends after several occurrences; interpolates {{ count }}.',
        },
        sectionRepeat: 'Heading of the section with the interval, unit and pattern.',
        sectionRange: 'Heading of the section with the start and the series end.',
        everyLabel: {
          one: {
            hourly: 'Word before an interval of 1 and this unit, such as "Every".',
            daily: 'Word before an interval of 1 and this unit, such as "Every".',
            weekly: 'Word before an interval of 1 and this unit, such as "Every".',
            monthly: 'Word before an interval of 1 and this unit, such as "Every".',
            yearly: 'Word before an interval of 1 and this unit, such as "Every".',
          },
          other: {
            hourly: 'Word before any other interval and this unit, such as "Every".',
            daily: 'Word before any other interval and this unit, such as "Every".',
            weekly: 'Word before any other interval and this unit, such as "Every".',
            monthly: 'Word before any other interval and this unit, such as "Every".',
            yearly: 'Word before any other interval and this unit, such as "Every".',
          },
        },
        starts: 'Word before the start date.',
        on: 'Word before the weekday buttons, and of the yearly date pattern choice.',
        ends: 'Word before the series end options.',
        never: 'End option for a series that never ends.',
        onDate: 'End option for a series that ends on a date.',
        after: 'End option for a series that ends after a number of occurrences.',
        times: {
          one: 'Suffix after the occurrence count input when it is 1.',
          other: 'Suffix after the occurrence count input for any other count.',
        },
        next: 'Heading of the upcoming-occurrences preview.',
      },
      ['calendar']
    ),
  ],
};
