import { RECURRENCE_WEEKDAYS, weekdayOf } from './types';
import type { RecurrenceNth, RecurrenceRule, RecurrenceWeekday } from './types';

export type RecurrenceTranslate = (key: string, params?: Record<string, string | number>) => string;

const NTH: Record<RecurrenceNth, string> = {
  1: 'first',
  2: 'second',
  3: 'third',
  4: 'fourth',
  [-1]: 'last',
};

export function weekdayName(day: RecurrenceWeekday, locale: string, weekday: 'short' | 'long') {
  return Temporal.PlainDate.from('2024-01-01')
    .add({ days: RECURRENCE_WEEKDAYS.indexOf(day) })
    .toLocaleString(locale, { weekday });
}

export function onPhrase(
  rule: RecurrenceRule,
  t: RecurrenceTranslate,
  locale: string
): string | null {
  if (rule.freq === 'weekly') {
    const first = RECURRENCE_WEEKDAYS.indexOf(rule.weekStart ?? 'mo');
    const days = new Set(rule.byDay ?? [weekdayOf(rule.start)]);
    const ordered = [
      ...RECURRENCE_WEEKDAYS.slice(first),
      ...RECURRENCE_WEEKDAYS.slice(0, first),
    ].filter(d => days.has(d));
    return t('onDays', { days: ordered.map(d => weekdayName(d, locale, 'short')).join(', ') });
  }
  if (rule.freq === 'monthly') {
    const m = rule.pattern;
    if (m && 'nth' in m) {
      return t('onNthWeekday', {
        nth: t(`nth_${NTH[m.nth]}`),
        weekday: weekdayName(m.day as RecurrenceWeekday, locale, 'long'),
      });
    }
    return t('onMonthDay', { day: m ? m.byMonthDay : rule.start.day });
  }
  return null;
}

/** Builds a localized sentence such as "Every 2 weeks on Mon, Wed, until Mar 1, 2027". */
export function describeRecurrence(
  rule: RecurrenceRule,
  translate: RecurrenceTranslate,
  locale: string
): string {
  const { freq, interval = 1, end } = rule;
  if (!freq) return translate('doesNotRepeat');

  const parts = [
    interval === 1 ? translate(`every_${freq}`) : translate(`everyN_${freq}`, { n: interval }),
  ];
  const on = onPhrase(rule, translate, locale);
  if (on) parts[0] += ` ${on}`;
  if (end) {
    parts.push(
      'count' in end
        ? translate('count', { count: end.count })
        : translate('until', { date: end.until.toLocaleString(locale, { dateStyle: 'medium' }) })
    );
  }
  return parts.join(', ');
}
